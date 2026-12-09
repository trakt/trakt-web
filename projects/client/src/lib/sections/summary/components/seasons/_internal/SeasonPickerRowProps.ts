import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type SeasonPickerRowProps = {
  show: ShowEntry;
  seasons: Season[];
  currentSeason: number;
  urlBuilder: (season: number) => string;
};
