import type { DataSource, TranslationHistoryItem } from '../types';

export const HISTORY_STORAGE_KEY = 'voxera-history';
export const HISTORY_STORAGE_VERSION = 1;
export const DEFAULT_MAX_HISTORY = 50;

const VALID_SOURCES = new Set<DataSource>(['manual', 'simulated', 'ble-test', 'device']);

/**
 * Validate and recover communication history entries from versioned or legacy array storage.
 */
export function parseStoredHistory(
  rawJson: string | null,
  maxItems: number = DEFAULT_MAX_HISTORY
): TranslationHistoryItem[] {
  if (!rawJson || !rawJson.trim()) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return [];
  }

  let rawItems: unknown[] = [];
  if (Array.isArray(parsed)) {
    rawItems = parsed;
  } else if (typeof parsed === 'object' && parsed !== null) {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.items)) {
      rawItems = obj.items;
    }
  }

  const recovered: TranslationHistoryItem[] = [];
  const seenIds = new Set<string>();

  for (const entry of rawItems) {
    if (recovered.length >= maxItems) break;
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) continue;

    const item = entry as Record<string, unknown>;
    const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : '';
    const text = typeof item.text === 'string' ? item.text.trim() : '';
    const source = item.source;
    const rawTime = item.timestamp;

    if (!id || !text || seenIds.has(id)) continue;
    if (typeof source !== 'string' || !VALID_SOURCES.has(source as DataSource)) continue;

    const timeMs =
      typeof rawTime === 'string' || typeof rawTime === 'number'
        ? Date.parse(String(rawTime))
        : rawTime instanceof Date
          ? rawTime.getTime()
          : NaN;
    if (!Number.isFinite(timeMs)) continue;

    const confidence =
      typeof item.confidence === 'number' && Number.isFinite(item.confidence)
        ? Math.max(0, Math.min(1, item.confidence))
        : undefined;
    const latencyMs =
      typeof item.latencyMs === 'number' && Number.isFinite(item.latencyMs) && item.latencyMs >= 0
        ? item.latencyMs
        : undefined;
    const rawPayload = typeof item.rawPayload === 'string' ? item.rawPayload : undefined;

    seenIds.add(id);
    recovered.push({
      id,
      text,
      source: source as DataSource,
      timestamp: new Date(timeMs),
      confidence,
      latencyMs,
      rawPayload,
    });
  }

  return recovered;
}

/** Serialize history items inside a versioned storage envelope. */
export function serializeStoredHistory(
  items: TranslationHistoryItem[],
  maxItems: number = DEFAULT_MAX_HISTORY
): string {
  return JSON.stringify({
    version: HISTORY_STORAGE_VERSION,
    items: items.slice(0, maxItems),
  });
}
