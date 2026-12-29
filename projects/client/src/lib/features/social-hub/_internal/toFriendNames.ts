import { getIntlLocale, languageTag } from '$lib/features/i18n/index.ts';
import { toConjunctionList } from '$lib/utils/formatting/string/toConjunctionList.ts';
import { toDisplayableName } from '$lib/utils/profile/toDisplayableName.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

const MAX_NAMED_FRIENDS = 2;

export function toFriendNames(
  friends: ReadonlyArray<Pick<UserProfile, 'username' | 'name'>>,
): string | null {
  if (friends.length === 0 || friends.length > MAX_NAMED_FRIENDS) return null;

  return toConjunctionList(
    friends.map(toDisplayableName),
    getIntlLocale(languageTag()),
  );
}
