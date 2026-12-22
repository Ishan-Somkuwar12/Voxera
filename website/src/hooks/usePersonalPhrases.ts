import { useCallback, useMemo, useRef, useState } from 'react';
import {
  addCustomPhrase,
  DEFAULT_PERSONAL_PHRASES_STATE,
  parsePersonalPhrases,
  PERSONAL_PHRASES_STORAGE_KEY,
  removeCustomPhrase,
  restoreCustomPhrase,
  toggleFavouritePhrase,
  updateCustomPhrase,
  type DeletedPhraseRecord,
} from '../lib/personalPhrases';
import type { CustomPhrase, PersonalPhrasesState, PhraseCategory } from '../types';

function persistState(state: PersonalPhrasesState): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(PERSONAL_PHRASES_STORAGE_KEY, JSON.stringify(state));
    }
    return null;
  } catch {
    return 'Unable to save phrase changes locally. Check browser storage settings.';
  }
}

export function usePersonalPhrases() {
  const [initialRecovery] = useState(() => {
    try {
      const raw =
        typeof window !== 'undefined' && window.localStorage
          ? window.localStorage.getItem(PERSONAL_PHRASES_STORAGE_KEY)
          : null;
      const parsed = parsePersonalPhrases(raw);
      let notice: string | null = parsed.recoveredFromCorruption
        ? 'Recovered valid custom phrases after ignoring malformed stored entries.'
        : null;
      if (parsed.recoveredFromCorruption) {
        const writeErr = persistState(parsed.state);
        if (writeErr) notice = writeErr;
      }
      return { state: parsed.state, notice };
    } catch {
      return {
        state: { ...DEFAULT_PERSONAL_PHRASES_STATE, customPhrases: [], favouriteIds: [] },
        notice: 'Recovered default phrase settings because local storage could not be read.',
      };
    }
  });

  const [state, setState] = useState<PersonalPhrasesState>(initialRecovery.state);
  const stateRef = useRef<PersonalPhrasesState>(initialRecovery.state);
  const [lastDeleted, setLastDeleted] = useState<DeletedPhraseRecord | null>(null);
  const [storageNotice, setStorageNotice] = useState<string | null>(initialRecovery.notice);

  const favouriteSet = useMemo(() => new Set(state.favouriteIds), [state.favouriteIds]);

  const commitState = useCallback((nextState: PersonalPhrasesState) => {
    stateRef.current = nextState;
    setState(nextState);
    const writeErr = persistState(nextState);
    if (writeErr) {
      setStorageNotice(writeErr);
    }
  }, []);

  const addPhrase = useCallback(
    (label: string, category: PhraseCategory = 'daily') => {
      const result = addCustomPhrase(stateRef.current, label, category);
      if (result.ok) {
        commitState(result.nextState);
      }
      return result;
    },
    [commitState]
  );

  const editPhrase = useCallback(
    (id: string, label: string, category: PhraseCategory) => {
      const result = updateCustomPhrase(stateRef.current, id, label, category);
      if (result.ok) {
        commitState(result.nextState);
      }
      return result;
    },
    [commitState]
  );

  const deletePhrase = useCallback(
    (id: string): DeletedPhraseRecord | null => {
      const { nextState, deleted } = removeCustomPhrase(stateRef.current, id);
      if (deleted) {
        commitState(nextState);
        setLastDeleted(deleted);
      }
      return deleted;
    },
    [commitState]
  );

  const undoDelete = useCallback((): CustomPhrase | null => {
    if (!lastDeleted) return null;
    const restored = lastDeleted.phrase;
    const nextState = restoreCustomPhrase(stateRef.current, lastDeleted);
    commitState(nextState);
    setLastDeleted(null);
    return restored;
  }, [lastDeleted, commitState]);

  const dismissUndo = useCallback(() => setLastDeleted(null), []);
  const dismissStorageNotice = useCallback(() => setStorageNotice(null), []);

  const toggleFavourite = useCallback(
    (id: string) => {
      const nextState = toggleFavouritePhrase(stateRef.current, id);
      commitState(nextState);
    },
    [commitState]
  );

  const isFavourite = useCallback((id: string) => favouriteSet.has(id), [favouriteSet]);

  return {
    customPhrases: state.customPhrases,
    favouriteIds: state.favouriteIds,
    lastDeleted,
    storageNotice,
    addPhrase,
    editPhrase,
    deletePhrase,
    undoDelete,
    dismissUndo,
    dismissStorageNotice,
    toggleFavourite,
    isFavourite,
  };
}
