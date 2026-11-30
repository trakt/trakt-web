import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowRecapStory } from '$lib/requests/models/ShowRecapStory.ts';

export type RecapStoryTimelineProps = {
  segments: ShowRecapStory['segments'];
  seasons: ReadonlyArray<Pick<Season, 'number' | 'episodes' | 'airDate'>>;
  nextSeason: number | null;
};
