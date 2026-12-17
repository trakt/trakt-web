import { flattenQueryPages } from '$lib/features/query/flattenQueryPages.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { personalListsQuery } from '$lib/requests/queries/users/personalListsQuery.ts';
import { userCommentsQuery } from '$lib/requests/queries/users/userCommentsQuery.ts';
import { userRatingsQuery } from '$lib/requests/queries/users/userRatingsQuery.ts';
import { combineLatest, map } from 'rxjs';
import { deriveYirActivityPreview } from './deriveYirActivityPreview.ts';

const PAGE_SIZE = 100;
const RATINGS_PAGE_SIZE = 50;

type UseYirActivityPreviewProps = {
  slug: string;
  year: number;
};

export function useYirActivityPreview({
  slug,
  year,
}: UseYirActivityPreviewProps) {
  const ratings = useInfiniteQuery(
    userRatingsQuery({ slug, limit: RATINGS_PAGE_SIZE }),
  ).pipe(map(flattenQueryPages));
  const comments = useInfiniteQuery(
    userCommentsQuery({ slug, limit: PAGE_SIZE }),
  ).pipe(map(flattenQueryPages));
  const lists = useInfiniteQuery(
    personalListsQuery({ slug, limit: PAGE_SIZE }),
  ).pipe(map(flattenQueryPages));

  return {
    preview: combineLatest([ratings, comments, lists]).pipe(
      map(([$ratings, $comments, $lists]) =>
        deriveYirActivityPreview({
          ratings: $ratings,
          comments: $comments,
          lists: $lists,
          year,
        }),
      ),
    ),
  };
}
