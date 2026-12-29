import { browser } from '$app/environment';
import { safeJsonParse } from '$lib/utils/json/safeJsonParse.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { type MonoTypeOperatorFunction } from 'rxjs';
import { tap } from 'rxjs/operators';
import { type Identity, orderArray } from './orderArray.ts';

export type DailyOrderArrayOptions<T> = {
  key: string;
  getId: (item: T) => Identity;
};

function getTodayKey() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date.getTime().toString();
}

function getCachedOrder(key: string): Record<string, Identity[]> {
  return safeJsonParse(safeLocalStorage.getItem(key), {});
}

function saveCachedOrder({
  key,
  orderKey,
  ids,
}: {
  key: string;
  orderKey: string;
  ids: Identity[];
}) {
  if (!browser) {
    return;
  }

  safeLocalStorage.setItem(key, JSON.stringify({ [orderKey]: ids }));
}

/**
 * RxJS operator that orders an array based on cached daily order from localStorage.
 * Automatically saves the final order back to localStorage.
 * An order saved under another edition is ignored.
 */
export function dailyOrderArray<T>(
  key: string,
  getId: (item: T) => Identity,
  edition?: string,
): MonoTypeOperatorFunction<Array<T>> {
  const orderKey = [getTodayKey(), edition].filter(Boolean).join('-');
  const cached = getCachedOrder(key);
  const cachedOrder = cached[orderKey];
  return (source) =>
    source.pipe(
      orderArray(getId, cachedOrder),
      tap((orderedItems) => {
        if (orderedItems.length > 0) {
          saveCachedOrder({ key, orderKey, ids: orderedItems.map(getId) });
        }
      }),
    );
}
