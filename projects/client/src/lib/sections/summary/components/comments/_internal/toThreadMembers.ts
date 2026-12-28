import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';

type ToThreadMembersProps = {
  comment: MediaComment;
  replies: ReadonlyArray<MediaComment>;
  currentUserId: number | string;
};

export function toThreadMembers({
  comment,
  replies,
  currentUserId,
}: ToThreadMembersProps): ReadonlyArray<UserProfile> {
  const latestFirst = replies.toSorted(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );
  const members = [comment, ...latestFirst].map(({ user }) => user);

  return dedupe(({ id }) => id, members).filter(
    ({ id }) => id !== currentUserId,
  );
}
