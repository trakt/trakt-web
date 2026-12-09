import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { isOwnComment } from './isOwnComment.ts';

type HoistOwnCommentsProps = {
  comments: MediaComment[];
  userId: number | string;
  /**
   * Your review of this item when it is known independently of the loaded
   * page. Injected when the page does not carry it, which is what keeps it
   * first under a sort that would otherwise bury it.
   */
  ownReview?: MediaComment;
};

/**
 * Pins the signed-in user's own reviews to the front of a list, keeping the
 * order the API returned for everything on either side of the split. Returns
 * the input untouched when there is nothing to hoist, so an unchanged list
 * keeps its identity and does not re-render the row.
 */
export function hoistOwnComments({
  comments,
  userId,
  ownReview,
}: HoistOwnCommentsProps): MediaComment[] {
  const fromPage = comments.filter((comment) => isOwnComment(comment, userId));

  // The page's copy wins when it has one - it carries the live like and reply
  // counts, where the injected copy is only as fresh as its own cache.
  const isInPage =
    ownReview != null &&
    fromPage.some((comment) => comment.id === ownReview.id);

  const own =
    ownReview != null && !isInPage ? [ownReview, ...fromPage] : fromPage;

  if (own.length === 0) {
    return comments;
  }

  const ownIds = new Set(own.map((comment) => comment.id));

  return [...own, ...comments.filter((comment) => !ownIds.has(comment.id))];
}
