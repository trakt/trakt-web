import { getIntlLocale, languageTag } from '$lib/features/i18n/index.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { ShareTitle } from '$lib/requests/models/ShareTitle.ts';
import { toDisplayableName } from '$lib/utils/profile/toDisplayableName.ts';

type ShareTitleLineParams = Pick<ShareTitle, 'receivedFrom' | 'sentTo'>;

export function toShareTitleLine({
  receivedFrom,
  sentTo,
}: ShareTitleLineParams): string | null {
  const list = new Intl.ListFormat(getIntlLocale(languageTag()), {
    type: 'conjunction',
  });
  const toNames = (users: ShareTitle['receivedFrom']) =>
    list.format(users.map(toDisplayableName));

  const lines = [
    receivedFrom.length > 0
      ? m.text_share_title_received_from({ names: toNames(receivedFrom) })
      : null,
    sentTo.length > 0
      ? m.text_share_title_sent_to({ names: toNames(sentTo) })
      : null,
  ].filter((line) => line != null);

  return lines.length > 0 ? lines.join(' · ') : null;
}
