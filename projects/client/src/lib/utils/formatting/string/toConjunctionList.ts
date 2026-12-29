import { createFormatCache } from '../_internal/createFormatCache.ts';

const getFormatter = createFormatCache(
  (intlLocale) => new Intl.ListFormat(intlLocale, { type: 'conjunction' }),
);

export function toConjunctionList(
  items: ReadonlyArray<string>,
  intlLocale: string,
): string {
  return getFormatter(intlLocale).format(items);
}
