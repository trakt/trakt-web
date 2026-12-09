import { safeJsonParse } from '$lib/utils/json/safeJsonParse.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { BehaviorSubject } from 'rxjs';

const STORAGE_KEY = 'where-to-watch-all-countries';

export function useWhereToWatchAllCountries() {
  const isAllCountries = new BehaviorSubject(
    Boolean(safeJsonParse(safeLocalStorage.getItem(STORAGE_KEY), false)),
  );

  return {
    isAllCountries: isAllCountries.asObservable(),
    setAllCountries: (value: boolean) => {
      safeLocalStorage.setItem(STORAGE_KEY, JSON.stringify(value));
      isAllCountries.next(value);
    },
  };
}
