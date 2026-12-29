import { getIntlLocale, languageTag } from '$lib/features/i18n/index.ts';
import * as m from '$lib/features/i18n/messages.ts';
import { toConjunctionList } from '$lib/utils/formatting/string/toConjunctionList.ts';

export function toPickedLine(titles: ReadonlyArray<string>): string {
  return m.text_mixtape_based_on({
    titles: toConjunctionList(titles, getIntlLocale(languageTag())),
  });
}
