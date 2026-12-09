import type { MediaSocial } from '$lib/requests/models/MediaSocial.ts';

export function toWatchedFriends(
  entries: ReadonlyArray<MediaSocial>,
): ReadonlyArray<MediaSocial['user']> {
  return entries
    .filter((entry) => entry.watched != null)
    .map((entry) => entry.user)
    .filter(
      (user, index, users) =>
        users.findIndex((other) => other.id === user.id) === index,
    );
}
