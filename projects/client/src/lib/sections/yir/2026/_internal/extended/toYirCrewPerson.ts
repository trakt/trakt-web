import type { YirDetail } from '$lib/requests/models/YirDetail.ts';
import type { YirCrewPerson } from './YirCrewPerson.ts';

type ToYirCrewPersonParams = {
  detail: YirDetail;
  name: string;
  avatar: { url: string } | null;
};

const MINUTES_PER_HOUR = 60;

export function toYirCrewPerson({
  detail,
  name,
  avatar,
}: ToYirCrewPersonParams): YirCrewPerson {
  const { shows, movies } = detail.stats;

  return {
    name,
    avatar,
    hours: (shows.minutes.total + movies.minutes.total) / MINUTES_PER_HOUR,
    plays: shows.playCounts.total + movies.playCounts.total,
    mostWatched: detail.mostWatched,
  };
}
