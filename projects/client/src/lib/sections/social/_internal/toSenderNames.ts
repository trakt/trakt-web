import { getIntlLocale, languageTag } from '$lib/features/i18n/index.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { toConjunctionList } from '$lib/utils/formatting/string/toConjunctionList.ts';
import { toShortName } from '$lib/utils/profile/toShortName.ts';

const MAX_NAMED = 2;

export function toSenderNames(
  senders: ReadonlyArray<Pick<UserProfile, 'username' | 'name'>>,
): string {
  const names = senders.map((sender) => toShortName(sender, senders));
  const [first] = names;

  if (first != null && names.length > MAX_NAMED) {
    return m.text_share_names_more({ name: first, count: names.length - 1 });
  }

  return toConjunctionList(names, getIntlLocale(languageTag()));
}
