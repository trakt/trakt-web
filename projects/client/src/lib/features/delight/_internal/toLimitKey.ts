import type { Milestone } from '../models/Milestone.ts';
import type { SavedWatch } from '../models/SavedWatch.ts';
import type { SeasonFinish } from '../models/SeasonFinish.ts';

export const toLimitKey = {
  rewatch: (watch: SavedWatch) =>
    watch.type === 'movie'
      ? `rewatch:movie:${watch.media.id}`
      : `rewatch:show:${watch.show.id}`,
  season: ({ show, season }: SeasonFinish) =>
    `season:${show.id}:${season.number}`,
  milestone: ({ type, count }: Milestone) => `milestone:${type}:${count}`,
  tonight: (day: string) => `tonight:${day}`,
};
