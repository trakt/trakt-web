import type { UserRatings } from '$lib/features/auth/queries/currentUserRatingsQuery.ts';
import type { MediaCredit } from '$lib/requests/models/MediaCredits.ts';

type ToPersonAverageRatingProps = {
  credits: ReadonlyArray<MediaCredit>;
  ratings: UserRatings | Nil;
};

/** The viewer's mean score, out of ten, across a person's titles they rated. */
export function toPersonAverageRating({
  credits,
  ratings,
}: ToPersonAverageRatingProps): number | null {
  if (!ratings) return null;

  const scores = credits.flatMap(({ media }) => {
    const rated = media.type === 'movie' ? ratings.movies : ratings.shows;
    const rating = rated.get(media.id)?.rating;

    return rating == null ? [] : [rating];
  });

  if (scores.length === 0) return null;

  return scores.reduce((sum, score) => sum + score, 0) / scores.length;
}
