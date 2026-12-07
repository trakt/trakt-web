import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { BehaviorSubject } from 'rxjs';

const LOCAL_STORAGE_KEY = 'trakt-watchlist-hoard-collapsed';

function readStored(): boolean | null {
  const stored = safeLocalStorage.getItem(LOCAL_STORAGE_KEY);
  return stored == null ? null : stored === 'true';
}

export function useHoardCollapsed() {
  const collapsed = new BehaviorSubject<boolean | null>(readStored());

  const toggle = (isCollapsed: boolean) => {
    const next = !isCollapsed;
    safeLocalStorage.setItem(LOCAL_STORAGE_KEY, String(next));
    collapsed.next(next);
  };

  return { collapsed, toggle };
}
