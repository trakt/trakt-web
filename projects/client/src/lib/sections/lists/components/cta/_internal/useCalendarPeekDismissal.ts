import { safeJsonParse } from '$lib/utils/json/safeJsonParse.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { BehaviorSubject } from 'rxjs';

const STORAGE_KEY = 'trakt_calendar_peek_dismissed';

const isDismissed = new BehaviorSubject(
  safeJsonParse(safeLocalStorage.getItem(STORAGE_KEY), false),
);

export function useCalendarPeekDismissal() {
  return {
    isDismissed: isDismissed.asObservable(),
    dismiss: () => {
      safeLocalStorage.setItem(STORAGE_KEY, JSON.stringify(true));
      isDismissed.next(true);
    },
  };
}
