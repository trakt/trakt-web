import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import { sumRemainingRuntime } from '$lib/utils/media/sumRemainingRuntime.ts';

type ProgressEpisode = Pick<EpisodeEntry, 'number' | 'runtime' | 'airDate'>;

type SeasonProgressProps = {
  episodes: ReadonlyArray<ProgressEpisode>;
  airedCount: number;
  watchedEpisodeNumbers: ReadonlySet<number>;
};

export type SeasonProgress = {
  aired: number;
  watched: number;
  left: number;
  leftMinutes: number;
  airedMinutes: number;
  /** Watched over aired, 0..1; nothing aired reads as 0. */
  fraction: number;
  isCaughtUp: boolean;
  nextAirDate?: Date;
};

/**
 * How far along the season you are. The first `airedCount` episodes count as
 * aired, the same cut the remaining-runtime sum uses.
 */
export function toSeasonProgress({
  episodes,
  airedCount,
  watchedEpisodeNumbers,
}: SeasonProgressProps): SeasonProgress {
  const ordered = [...episodes].sort((a, b) => a.number - b.number);
  const airedEpisodes = ordered.slice(0, Math.max(0, airedCount));
  const unairedEpisodes = ordered.slice(Math.max(0, airedCount));

  const watched = airedEpisodes.filter((episode) =>
    watchedEpisodeNumbers.has(episode.number),
  ).length;
  const left = airedEpisodes.length - watched;

  return {
    aired: airedEpisodes.length,
    watched,
    left,
    leftMinutes: sumRemainingRuntime({
      episodes: ordered,
      airedCount,
      watchedEpisodeNumbers,
    }),
    airedMinutes: airedEpisodes.reduce(
      (total, episode) => total + (episode.runtime || 0),
      0,
    ),
    fraction: airedEpisodes.length === 0 ? 0 : watched / airedEpisodes.length,
    isCaughtUp: airedEpisodes.length > 0 && left === 0,
    nextAirDate: unairedEpisodes.at(0)?.airDate,
  };
}
