import { safeJsonParse } from '$lib/utils/json/safeJsonParse.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { BehaviorSubject, map } from 'rxjs';
import { z } from 'zod';
import { resolveSectionOrder } from './resolveSectionOrder.ts';

const SECTION_ORDER_PREFIX = 'section_order';

const storedOrderSchema = z.array(z.string());

type ActiveOrder = {
  page: string;
  ids: ReadonlyArray<string>;
  defaults: ReadonlyArray<string>;
};

type SectionOrderParams = {
  page: string;
  defaults: ReadonlyArray<string>;
};

function storageKey(page: string) {
  return `${SECTION_ORDER_PREFIX}_${page}`;
}

function readStoredOrder(page: string): ReadonlyArray<string> {
  const parsed = storedOrderSchema.safeParse(
    safeJsonParse(safeLocalStorage.getItem(storageKey(page)), []),
  );

  return parsed.success ? parsed.data : [];
}

export function createSectionOrderStore() {
  const active = new BehaviorSubject<ActiveOrder | null>(null);

  return {
    active: active.asObservable(),
    orderFor: ({ page, defaults }: SectionOrderParams) =>
      active.pipe(
        map((order) => (order?.page === page ? order.ids : defaults)),
      ),
    activate: ({ page, defaults }: SectionOrderParams) =>
      active.next({
        page,
        defaults,
        ids: resolveSectionOrder({ stored: readStoredOrder(page), defaults }),
      }),
    deactivate: (page: string) => {
      if (active.value?.page !== page) return;

      active.next(null);
    },
    save: (ids: ReadonlyArray<string>) => {
      const current = active.value;
      if (!current) return;

      const resolved = resolveSectionOrder({
        stored: ids,
        defaults: current.defaults,
      });

      safeLocalStorage.setItem(
        storageKey(current.page),
        JSON.stringify(resolved),
      );
      active.next({ ...current, ids: resolved });
    },
  };
}
