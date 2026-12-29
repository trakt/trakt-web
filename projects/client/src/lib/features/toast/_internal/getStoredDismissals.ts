import { safeJsonParse } from '$lib/utils/json/safeJsonParse.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { DISMISSAL_STORAGE_KEY } from '../constants/index.ts';
import type { StoredDismissalsV2 } from '../models/StoredDismissal.ts';
import { normalizeDismissalItems } from './normalizeDismissalItems.ts';

const EMPTY_DATA: StoredDismissalsV2 = {
  version: 2,
  items: [],
};

function parseStoredDismissals(raw: string | Nil): StoredDismissalsV2 | null {
  const parsed = safeJsonParse<Partial<StoredDismissalsV2>>(raw, {});

  if (parsed.version !== 2 || !Array.isArray(parsed.items)) {
    return null;
  }

  return { version: 2, items: normalizeDismissalItems(parsed.items) };
}

export function getStoredDismissals(): StoredDismissalsV2 {
  return (
    parseStoredDismissals(safeLocalStorage.getItem(DISMISSAL_STORAGE_KEY)) ??
    EMPTY_DATA
  );
}
