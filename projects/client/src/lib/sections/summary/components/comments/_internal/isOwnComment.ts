import type { MediaComment } from '$lib/requests/models/MediaComment.ts';

/**
 * Whether a comment was written by the given user. The anonymous user carries
 * id `0`, which no real comment author can match, so this is safely `false`
 * while signed out.
 */
export function isOwnComment(
  comment: MediaComment,
  userId: number | string,
): boolean {
  return comment.user.id === userId;
}
