import type { UserRatingEntry } from '$lib/requests/queries/users/userRatingsQuery.ts';
import type { SendableTitle } from './SendableTitle.ts';
import { toSendableTitle } from './toSendableTitle.ts';

const MIN_RATING = 8;

export function toRatedHighly(
  entries: ReadonlyArray<UserRatingEntry>,
): ReadonlyArray<SendableTitle> {
  return entries
    .filter(({ rating }) => rating >= MIN_RATING)
    .flatMap((entry) => {
      switch (entry.type) {
        case 'movie':
          return [toSendableTitle(entry.movie)];
        case 'show':
          return [toSendableTitle(entry.show)];
        case 'season':
        case 'episode':
          return [];
      }
    });
}
