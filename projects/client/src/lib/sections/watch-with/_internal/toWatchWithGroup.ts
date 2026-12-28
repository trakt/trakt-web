import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { toUserSlug } from '$lib/utils/profile/toUserSlug.ts';

type WatchWithGroupParams = {
  friends: ReadonlyArray<UserProfile>;
  watching: ReadonlyArray<string>;
  picked: ReadonlyArray<string>;
  type?: MediaType;
  isSplit: boolean;
};

export function toWatchWithGroup({
  friends,
  watching,
  picked,
  type,
  isSplit,
}: WatchWithGroupParams) {
  const slugs = watching.length > 0 ? watching : picked;
  const bySlug = new Map(friends.map((friend) => [toUserSlug(friend), friend]));
  const members = slugs.flatMap((slug) => bySlug.get(slug) ?? []);

  return {
    slugs,
    members,
    type,
    hasResults: isSplit ? slugs.length > 0 : watching.length > 0,
    isEveryoneFound: members.length === slugs.length,
  };
}
