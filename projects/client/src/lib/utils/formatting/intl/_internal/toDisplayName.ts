import type { AvailableLanguage } from '$lib/features/i18n/index.ts';
import { createFormatCache } from '../../_internal/createFormatCache.ts';

type DisplayNamesType = 'language' | 'region';

type ToDisplayNameProps = {
  code: string;
  languageTag: AvailableLanguage;
  type: DisplayNamesType;
};

const getDisplayNames = {
  language: createFormatCache(
    (intlLocale) => new Intl.DisplayNames(intlLocale, { type: 'language' }),
  ),
  region: createFormatCache(
    (intlLocale) => new Intl.DisplayNames(intlLocale, { type: 'region' }),
  ),
};

export function toDisplayName({ code, languageTag, type }: ToDisplayNameProps) {
  try {
    const displayName = getDisplayNames[type](languageTag).of(
      code.toUpperCase(),
    );

    return displayName ?? code;
  } catch {
    return code;
  }
}
