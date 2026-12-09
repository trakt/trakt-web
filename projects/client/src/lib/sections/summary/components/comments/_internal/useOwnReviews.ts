import { useAuth } from '$lib/features/auth/stores/useAuth.ts';
import { userCommentsQuery } from '$lib/requests/queries/users/userCommentsQuery.ts';
import type { UserCommentEntry } from '$lib/requests/queries/users/userCommentsQuery.ts';
import { usePaginatedListQuery } from '$lib/sections/lists/stores/usePaginatedListQuery.ts';
import { DEFAULT_DRILL_SIZE } from '$lib/utils/constants.ts';
import { type Observable, of, switchMap } from 'rxjs';

type UseOwnReviewsResult = {
  entries: Observable<UserCommentEntry[]>;
  /**
   * True until the lookup can answer "have you reviewed this?". Callers that
   * show something only to non-reviewers wait it out, so the answer never
   * arrives late enough to pull a rendered card back out.
   */
  isLoading: Observable<boolean>;
};

/**
 * Your own review activity, which is how a reviews list can lead with your
 * review even when the item's own comment page does not contain it: a review
 * with no likes sorts last under "popular", so its page may never be fetched.
 *
 * Deliberately takes no media - the query key is the same everywhere, so every
 * summary page in a session shares one cached response, and callers narrow it
 * with `findOwnReview`. It already invalidates when you post.
 */
export function useOwnReviews(): UseOwnReviewsResult {
  const { isAuthorized } = useAuth();
  const { list, isLoading } = usePaginatedListQuery(
    userCommentsQuery({ slug: 'me', limit: DEFAULT_DRILL_SIZE }),
  );

  // Subscribed only once authorized - `me` has no meaning while signed out and
  // the request would come back a 401.
  const authorized = <T>(source: Observable<T>, anonymous: T): Observable<T> =>
    isAuthorized.pipe(
      switchMap(($authorized) => ($authorized ? source : of(anonymous))),
    );

  return {
    entries: authorized(list, []),
    isLoading: authorized(isLoading, false),
  };
}
