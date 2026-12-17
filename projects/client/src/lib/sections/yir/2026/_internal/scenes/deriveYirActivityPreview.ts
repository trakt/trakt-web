import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { UserCommentEntry } from '$lib/requests/queries/users/userCommentsQuery.ts';
import type { UserRatingEntry } from '$lib/requests/queries/users/userRatingsQuery.ts';

const RATED_LIMIT = 5;
const LISTS_LIMIT = 4;

type DeriveYirActivityPreviewParams = {
  ratings: ReadonlyArray<UserRatingEntry>;
  comments: ReadonlyArray<UserCommentEntry>;
  lists: ReadonlyArray<MediaListSummary>;
  year: number;
};

const isFromYear = (date: Date, year: number) => date.getFullYear() === year;

const isQuotable = ({ comment }: UserCommentEntry) =>
  !comment.isSpoiler && comment.parentId === 0 && comment.comment.trim() !== '';

const toRatedMedia = (entry: UserRatingEntry) => ({
  media: entry.type === 'movie' ? entry.movie : entry.show,
  rating: entry.rating,
});

const isFirstOfItsTitle = (
  item: ReturnType<typeof toRatedMedia>,
  index: number,
  items: ReadonlyArray<ReturnType<typeof toRatedMedia>>,
) => items.findIndex(({ media }) => media.key === item.media.key) === index;

export function deriveYirActivityPreview({
  ratings,
  comments,
  lists,
  year,
}: DeriveYirActivityPreviewParams) {
  const rated = ratings
    .filter((entry) => isFromYear(entry.ratedAt, year))
    .toSorted((a, b) => b.ratedAt.getTime() - a.ratedAt.getTime())
    .map(toRatedMedia)
    .filter(isFirstOfItsTitle)
    .slice(0, RATED_LIMIT);

  const review =
    comments
      .filter((entry) => isFromYear(entry.comment.createdAt, year))
      .filter(isQuotable)
      .toSorted(
        (a, b) => b.comment.createdAt.getTime() - a.comment.createdAt.getTime(),
      )
      .at(0) ?? null;

  const created = lists
    .filter((list) => isFromYear(list.createdAt, year))
    .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, LISTS_LIMIT);

  return { rated, review, lists: created };
}
