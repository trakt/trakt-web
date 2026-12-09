import { map, type Observable } from 'rxjs';
import type { AwardNomination } from './_internal/models/AwardNomination.ts';
import { toAwardCategoryName } from './_internal/toAwardCategoryName.ts';
import { toAwardName } from './_internal/toAwardName.ts';
import type { MediaAward } from './MediaAward.ts';
import { useAwards } from './useAwards.ts';

type MediaAwardsTarget = {
  type: 'movie' | 'show';
  slug: string;
};

function toMediaAward(entry: AwardNomination): MediaAward {
  return {
    key: entry.key,
    body: toAwardName({ ceremony: entry.ceremony.key, count: 1 }),
    category: toAwardCategoryName(entry.category),
    year: entry.year,
    isWinner: entry.won === true,
  };
}

/*
  Wins ahead of nominations, then most recent first. A header showing two of
  five should show the two worth bragging about.
*/
function byRank(a: MediaAward, b: MediaAward) {
  if (a.isWinner !== b.isWinner) return a.isWinner ? -1 : 1;
  return b.year - a.year;
}

/**
 * A title's awards as the header rows show them: the ceremony's short name,
 * the category without its "Award for" prefix, the year, and whether it won.
 */
export function useMediaAwards(target$: Observable<MediaAwardsTarget>): {
  awards: Observable<ReadonlyArray<MediaAward>>;
} {
  const { nominations } = useAwards(target$);

  return {
    awards: nominations.pipe(
      map((entries) => entries.map(toMediaAward).toSorted(byRank)),
    ),
  };
}
