import * as m from '$lib/features/i18n/messages.ts';
import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import { toTranslatedType } from '$lib/utils/formatting/string/toTranslatedType.ts';

export function toTypeLine({
  type,
  year,
}: Pick<MediaEntry, 'type' | 'year'>): string {
  const translated = toTranslatedType(type);

  return year
    ? m.text_watch_with_type_year({ type: translated, year })
    : translated;
}
