import { getIntlLocale, languageTag } from '$lib/features/i18n/index.ts';
import * as m from '$lib/features/i18n/messages.ts';

type ToSendLabelParams = {
  names: ReadonlyArray<string>;
  groupSize: number;
};

export function toSendLabel({ names, groupSize }: ToSendLabelParams): string {
  if (names.length > 1 && names.length === groupSize) {
    return m.button_text_send_to_all();
  }

  return m.button_text_send_to_names({
    names: new Intl.ListFormat(getIntlLocale(languageTag()), {
      type: 'conjunction',
    }).format(names),
  });
}
