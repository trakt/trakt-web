import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';

const EDITION_KEY = 'recommended-order-edition';

export const recommendedOrderEdition = {
  current: () => safeLocalStorage.getItem(EDITION_KEY) ?? undefined,
  renew: () => safeLocalStorage.setItem(EDITION_KEY, Date.now().toString()),
};
