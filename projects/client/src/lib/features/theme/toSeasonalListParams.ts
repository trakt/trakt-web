import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import type { SeasonalThemeId } from './models/SeasonalThemeId.ts';
import { resolveUpcomingYear } from './utils/resolveUpcomingYear.ts';

type SeasonalListFeed = 'trending' | 'anticipated' | 'popular';

type SeasonalListParamsProps = {
  theme: SeasonalThemeId;
  feed: SeasonalListFeed;
  now?: Date;
};

const BEST_OF_RATINGS = '75-100';

function newYearFilter({
  feed,
  now,
}: Pick<SeasonalListParamsProps, 'feed' | 'now'>): FilterParams['filter'] {
  const upcomingYear = resolveUpcomingYear(now);

  if (feed === 'anticipated') return { years: `${upcomingYear}` };

  return { years: `${upcomingYear - 1}`, ratings: BEST_OF_RATINGS };
}

export function toSeasonalListParams({
  theme,
  feed,
  now,
}: SeasonalListParamsProps): FilterParams {
  if (theme === 'new-year') return { filter: newYearFilter({ feed, now }) };

  return { theme };
}
