import { languageTag } from '$lib/features/i18n/index.ts';
import { toHumanCurrency } from '$lib/utils/formatting/currency/toHumanCurrency.ts';

type ToStorePriceProps = {
  readonly price: number | null;
  readonly currency: string | null;
};

const MISSING_PRICE = '—';

export function toStorePrice({ price, currency }: ToStorePriceProps): string {
  if (!price || !currency) return MISSING_PRICE;

  return toHumanCurrency({
    price,
    currency,
    locale: languageTag(),
    currencyDisplay: 'narrowSymbol',
  });
}
