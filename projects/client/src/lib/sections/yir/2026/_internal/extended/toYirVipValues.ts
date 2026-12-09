import type { YirDetail } from '$lib/requests/models/YirDetail.ts';
import type { YirVipValues } from './YirVipValues.ts';

type ToYirVipValuesParams = {
  detail: YirDetail;
  streak: number | null;
};

const withValue = <K extends string>(
  id: K,
  value: number | null | undefined,
) => (value === null || value === undefined ? {} : { [id]: value });

export function toYirVipValues({
  detail,
  streak,
}: ToYirVipValuesParams): YirVipValues {
  const { all, shows, movies } = detail.stats;

  return {
    ...withValue('hours', all.minutes.total / 60),
    ...withValue('plays', all.playCounts.total),
    ...withValue('shows', shows.itemsCount),
    ...withValue('movies', movies.itemsCount),
    ...withValue('ratings', all.ratingsCounts.total),
    ...withValue('streak', streak),
  };
}
