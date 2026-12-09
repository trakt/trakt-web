import type { UserCommentEntry } from '$lib/requests/queries/users/userCommentsQuery.ts';

type ShareReviewTarget =
  | { type: 'movie'; id: number }
  | { type: 'episode'; id: number };

type PickShareReviewProps = {
  entries: ReadonlyArray<UserCommentEntry>;
  target: ShareReviewTarget;
};

export type ShareReview = {
  text: string;
  isSpoiler: boolean;
};

function isOnTarget(entry: UserCommentEntry, target: ShareReviewTarget) {
  if (target.type === 'movie') {
    return entry.type === 'movie' && entry.media.id === target.id;
  }

  return entry.type === 'episode' && entry.episode.id === target.id;
}

function byPreference(a: UserCommentEntry, b: UserCommentEntry) {
  if (a.comment.isReview !== b.comment.isReview) {
    return a.comment.isReview ? -1 : 1;
  }

  return b.comment.createdAt.getTime() - a.comment.createdAt.getTime();
}

/**
 * Picks the comment to print on a share card: your own top-level comment on
 * that exact item, a flagged review first, otherwise the newest one.
 */
export function pickShareReview({
  entries,
  target,
}: PickShareReviewProps): ShareReview | null {
  const picked = entries
    .filter((entry) => isOnTarget(entry, target))
    .filter((entry) => entry.comment.parentId === 0)
    .filter((entry) => entry.comment.comment.trim() !== '')
    .toSorted(byPreference)
    .at(0);

  if (!picked) return null;

  return {
    text: picked.comment.comment,
    isSpoiler: picked.comment.isSpoiler,
  };
}
