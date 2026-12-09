import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';

export type SeasonProgressBarProps = {
  seasonNumber: number;
  episodes: ReadonlyArray<Pick<EpisodeEntry, 'number' | 'runtime' | 'airDate'>>;
  airedCount: number;
  watchedEpisodeNumbers: ReadonlySet<number>;
  loading?: boolean;
};
