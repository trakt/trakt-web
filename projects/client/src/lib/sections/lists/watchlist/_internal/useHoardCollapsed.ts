import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { BehaviorSubject } from 'rxjs';

const LOCAL_STORAGE_KEY = 'trakt-watchlist-hoard-collapsed';

export function useHoardCollapsed() {
  const collapsed = new BehaviorSubject(
    safeLocalStorage.getItem(LOCAL_STORAGE_KEY) === 'true',
  );

  const toggle = () => {
    const next = !collapsed.value;
    safeLocalStorage.setItem(LOCAL_STORAGE_KEY, String(next));
    collapsed.next(next);
  };

  return { collapsed, toggle };
}
