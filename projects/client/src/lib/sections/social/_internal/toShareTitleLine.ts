import { getIntlLocale, languageTag } from '$lib/features/i18n/index.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { ShareTitle } from '$lib/requests/models/ShareTitle.ts';
import { toDisplayableName } from '$lib/utils/profile/toDisplayableName.ts';

type ShareTitleLineParams = Pick<ShareTitle, 'receivedFrom'>;

export function toShareTitleLine({
  receivedFrom,
}: ShareTitleLineParams): string | null {
  if (receivedFrom.length === 0) {
    return null;
  }

  const list = new Intl.ListFormat(getIntlLocale(languageTag()), {
    type: 'conjunction',
  });

  return m.text_share_title_received_from({
    names: list.format(receivedFrom.map(toDisplayableName)),
  });
}
