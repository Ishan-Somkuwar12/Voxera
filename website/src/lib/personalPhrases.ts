import { QUICK_PHRASES } from './constants';
import type {
  CustomPhrase,
  PersonalPhrasesState,
  PhraseCategory,
} from '../types';

export const PERSONAL_PHRASES_STORAGE_KEY = 'voxera-personal-phrases';
export const PERSONAL_PHRASES_VERSION = 1;
export const MAX_CUSTOM_PHRASE_LENGTH = 180;
export const MAX_CUSTOM_PHRASES = 60;

export const PHRASE_CATEGORIES: readonly {
  readonly id: PhraseCategory;
  readonly label: string;
}[] = [
  { id: 'daily', label: 'Daily' },
  { id: 'core', label: 'Core' },
  { id: 'needs', label: 'Needs' },
  { id: 'urgent', label: 'Urgent' },
  { id: 'people', label: 'People' },
] as const;

const VALID_CATEGORIES = new Set<PhraseCategory>(PHRASE_CATEGORIES.map(c => c.id));
const BUILT_IN_PHRASE_IDS = new Set<string>(QUICK_PHRASES.map(p => p.id));

export const DEFAULT_PERSONAL_PHRASES_STATE: PersonalPhrasesState = {
  version: PERSONAL_PHRASES_VERSION,
  customPhrases: [],
  favouriteIds: [],
};

export interface DeletedPhraseRecord {
  phrase: CustomPhrase;
  index: number;
  wasFavourite: boolean;
}

export interface PhraseMutationResult {
  ok: boolean;
  error?: string;
  phrase?: CustomPhrase;
  nextState: PersonalPhrasesState;
}

/** Collapse consecutive whitespace, trim ends, and bound phrase length. */
export function normalizePhraseLabel(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, MAX_CUSTOM_PHRASE_LENGTH);
}

/** Guard checking whether a value matches a supported phrase category. */
export function isValidPhraseCategory(value: unknown): value is PhraseCategory {
  return typeof value === 'string' && VALID_CATEGORIES.has(value as PhraseCategory);
}

function generatePhraseId(): string {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return `custom-${globalThis.crypto.randomUUID()}`;
  }
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function sanitizeIsoTimestamp(value: unknown, fallback: string): { iso: string; valid: boolean } {
  if (typeof value === 'string' && value.trim()) {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) {
      return { iso: new Date(parsed).toISOString(), valid: true };
    }
  }
  return { iso: fallback, valid: false };
}

/**
 * Parse and sanitize stored custom phrases & favourites.
 * Recovers valid items even when sibling records are corrupted or schema versions differ.
 */
export function parsePersonalPhrases(
  rawJson: string | null,
  builtInIds: Iterable<string> = BUILT_IN_PHRASE_IDS
): { state: PersonalPhrasesState; recoveredFromCorruption: boolean } {
  if (!rawJson || !rawJson.trim()) {
    return {
      state: { ...DEFAULT_PERSONAL_PHRASES_STATE, customPhrases: [], favouriteIds: [] },
      recoveredFromCorruption: false,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      state: { ...DEFAULT_PERSONAL_PHRASES_STATE, customPhrases: [], favouriteIds: [] },
      recoveredFromCorruption: true,
    };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {
      state: { ...DEFAULT_PERSONAL_PHRASES_STATE, customPhrases: [], favouriteIds: [] },
      recoveredFromCorruption: true,
    };
  }

  const record = parsed as Record<string, unknown>;
  let recoveredFromCorruption = false;
  const nowIso = new Date().toISOString();

  if (record.version !== PERSONAL_PHRASES_VERSION) {
    recoveredFromCorruption = true;
  }

  const rawPhrases = Array.isArray(record.customPhrases) ? record.customPhrases : [];
  if (record.customPhrases !== undefined && !Array.isArray(record.customPhrases)) {
    recoveredFromCorruption = true;
  }

  const seenIds = new Set<string>();
  const seenLabels = new Set<string>();
  const customPhrases: CustomPhrase[] = [];

  for (const entry of rawPhrases) {
    if (customPhrases.length >= MAX_CUSTOM_PHRASES) {
      recoveredFromCorruption = true;
      break;
    }

    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      recoveredFromCorruption = true;
      continue;
    }

    const item = entry as Record<string, unknown>;
    const rawId = typeof item.id === 'string' ? item.id.trim() : '';
    const cleanLabel = typeof item.label === 'string' ? normalizePhraseLabel(item.label) : '';

    if (!rawId || !cleanLabel || BUILT_IN_PHRASE_IDS.has(rawId)) {
      recoveredFromCorruption = true;
      continue;
    }

    const labelKey = cleanLabel.toLowerCase();
    if (seenIds.has(rawId) || seenLabels.has(labelKey)) {
      recoveredFromCorruption = true;
      continue;
    }

    let category: PhraseCategory = 'daily';
    if (isValidPhraseCategory(item.category)) {
      category = item.category;
    } else if (item.category !== undefined) {
      recoveredFromCorruption = true;
    }

    const created = sanitizeIsoTimestamp(item.createdAt, nowIso);
    const updated = sanitizeIsoTimestamp(item.updatedAt, created.iso);
    if (!created.valid || !updated.valid) {
      recoveredFromCorruption = true;
    }

    seenIds.add(rawId);
    seenLabels.add(labelKey);
    customPhrases.push({
      id: rawId,
      label: cleanLabel,
      category,
      createdAt: created.iso,
      updatedAt: updated.iso,
    });
  }

  const validBuiltIn = new Set(builtInIds);
  const validPhraseIds = new Set<string>([...validBuiltIn, ...seenIds]);
  const rawFavs = Array.isArray(record.favouriteIds) ? record.favouriteIds : [];
  if (record.favouriteIds !== undefined && !Array.isArray(record.favouriteIds)) {
    recoveredFromCorruption = true;
  }

  const favouriteIds: string[] = [];
  const seenFavs = new Set<string>();
  for (const fav of rawFavs) {
    if (typeof fav !== 'string' || !validPhraseIds.has(fav)) {
      recoveredFromCorruption = true;
      continue;
    }
    if (!seenFavs.has(fav)) {
      seenFavs.add(fav);
      favouriteIds.push(fav);
    }
  }

  return {
    state: {
      version: PERSONAL_PHRASES_VERSION,
      customPhrases,
      favouriteIds,
    },
    recoveredFromCorruption,
  };
}

function hasLabelConflict(
  state: PersonalPhrasesState,
  cleanLabel: string,
  excludeCustomId?: string
): boolean {
  const key = cleanLabel.toLowerCase();
  if (QUICK_PHRASES.some(p => p.label.toLowerCase() === key)) {
    return true;
  }
  return state.customPhrases.some(
    p => p.id !== excludeCustomId && p.label.toLowerCase() === key
  );
}

/** Add a validated custom phrase without modifying built-in constants. */
export function addCustomPhrase(
  state: PersonalPhrasesState,
  rawLabel: string,
  category: PhraseCategory = 'daily'
): PhraseMutationResult {
  const cleanLabel = normalizePhraseLabel(rawLabel);
  if (!cleanLabel) {
    return { ok: false, error: 'Enter a phrase before saving.', nextState: state };
  }
  if (state.customPhrases.length >= MAX_CUSTOM_PHRASES) {
    return {
      ok: false,
      error: `Custom phrase limit (${MAX_CUSTOM_PHRASES}) reached. Delete unused phrases first.`,
      nextState: state,
    };
  }
  if (hasLabelConflict(state, cleanLabel)) {
    return {
      ok: false,
      error: `"${cleanLabel}" is already in your Phrase Deck.`,
      nextState: state,
    };
  }

  const safeCategory: PhraseCategory = isValidPhraseCategory(category) ? category : 'daily';
  const now = new Date().toISOString();
  const phrase: CustomPhrase = {
    id: generatePhraseId(),
    label: cleanLabel,
    category: safeCategory,
    createdAt: now,
    updatedAt: now,
  };

  return {
    ok: true,
    phrase,
    nextState: {
      ...state,
      version: PERSONAL_PHRASES_VERSION,
      customPhrases: [phrase, ...state.customPhrases],
    },
  };
}

/** Edit an existing custom phrase label and category safely. */
export function updateCustomPhrase(
  state: PersonalPhrasesState,
  id: string,
  rawLabel: string,
  category: PhraseCategory
): PhraseMutationResult {
  const target = state.customPhrases.find(p => p.id === id);
  if (!target) {
    return { ok: false, error: 'Custom phrase was not found.', nextState: state };
  }

  const cleanLabel = normalizePhraseLabel(rawLabel);
  if (!cleanLabel) {
    return { ok: false, error: 'Phrase text cannot be empty.', nextState: state };
  }
  if (hasLabelConflict(state, cleanLabel, id)) {
    return {
      ok: false,
      error: `"${cleanLabel}" already exists in your Phrase Deck.`,
      nextState: state,
    };
  }

  const updated: CustomPhrase = {
    ...target,
    label: cleanLabel,
    category: isValidPhraseCategory(category) ? category : target.category,
    updatedAt: new Date().toISOString(),
  };

  return {
    ok: true,
    phrase: updated,
    nextState: {
      ...state,
      version: PERSONAL_PHRASES_VERSION,
      customPhrases: state.customPhrases.map(p => (p.id === id ? updated : p)),
    },
  };
}

/** Remove a custom phrase and capture undo metadata cleanly. */
export function removeCustomPhrase(
  state: PersonalPhrasesState,
  id: string
): { nextState: PersonalPhrasesState; deleted: DeletedPhraseRecord | null } {
  const index = state.customPhrases.findIndex(p => p.id === id);
  if (index === -1) {
    return { nextState: state, deleted: null };
  }

  const phrase = state.customPhrases[index];
  const wasFavourite = state.favouriteIds.includes(id);

  return {
    nextState: {
      ...state,
      version: PERSONAL_PHRASES_VERSION,
      customPhrases: state.customPhrases.filter(p => p.id !== id),
      favouriteIds: state.favouriteIds.filter(favId => favId !== id),
    },
    deleted: { phrase, index, wasFavourite },
  };
}

/** Restore a deleted custom phrase and its favourite status. */
export function restoreCustomPhrase(
  state: PersonalPhrasesState,
  deleted: DeletedPhraseRecord
): PersonalPhrasesState {
  if (state.customPhrases.some(p => p.id === deleted.phrase.id)) {
    return state;
  }

  const nextCustom = [...state.customPhrases];
  const insertAt = Math.max(0, Math.min(deleted.index, nextCustom.length));
  nextCustom.splice(insertAt, 0, deleted.phrase);

  const nextFavs =
    deleted.wasFavourite && !state.favouriteIds.includes(deleted.phrase.id)
      ? [...state.favouriteIds, deleted.phrase.id]
      : state.favouriteIds;

  return {
    ...state,
    version: PERSONAL_PHRASES_VERSION,
    customPhrases: nextCustom,
    favouriteIds: nextFavs,
  };
}

/** Toggle favourite state for either a built-in quick phrase ID or custom phrase ID. */
export function toggleFavouritePhrase(
  state: PersonalPhrasesState,
  id: string
): PersonalPhrasesState {
  if (!BUILT_IN_PHRASE_IDS.has(id) && !state.customPhrases.some(p => p.id === id)) {
    return state;
  }

  const exists = state.favouriteIds.includes(id);
  const favouriteIds = exists
    ? state.favouriteIds.filter(fav => fav !== id)
    : [...state.favouriteIds, id];

  return {
    ...state,
    version: PERSONAL_PHRASES_VERSION,
    favouriteIds,
  };
}
