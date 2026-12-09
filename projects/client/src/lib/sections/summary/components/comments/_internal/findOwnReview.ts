import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { UserCommentEntry } from '$lib/requests/queries/users/userCommentsQuery.ts';
import type { CommentTypeProps } from '../CommentsProps.ts';

type FindOwnReviewProps = {
  entries: UserCommentEntry[];
  slug: string;
} & CommentTypeProps;

/**
 * Picks the signed-in user's own review of one item out of their review
 * activity. Movies and shows are matched on the summary slug, episodes on the
 * episode's trakt id.
 *
 * Seasons are not representable in `UserCommentEntry`, so a season review is
 * never found here and the caller falls back to whatever the loaded page holds.
 */
export function findOwnReview({
  entries,
  slug,
  ...target
}: FindOwnReviewProps): MediaComment | undefined {
  if (target.type === 'season') {
    return undefined;
  }

  const match = entries.find((entry) => {
    if (target.type === 'episode') {
      return entry.type === 'episode' && entry.episode.id === target.id;
    }

    return entry.type === target.type && entry.media.slug === slug;
  });

  return match?.comment;
}
