import { createFormatCache } from '../../_internal/createFormatCache.ts';

export function createNumberFormatCache(options: Intl.NumberFormatOptions) {
  return createFormatCache(
    (intlLocale) => new Intl.NumberFormat(intlLocale, options),
  );
}
