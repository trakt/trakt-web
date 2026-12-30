import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type SeasonFinish = {
  show: ShowEntry;
  season: Season;
  nextSeason: Season | null;
};
