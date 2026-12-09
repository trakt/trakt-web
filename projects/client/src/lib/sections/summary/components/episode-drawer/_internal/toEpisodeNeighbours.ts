import type { Season } from '$lib/requests/models/Season.ts';

type EpisodeTarget = {
  season: number;
  episode: number;
};

type EpisodeNeighboursProps = {
  season: number;
  episode: number;
  seasons: ReadonlyArray<Season>;
};

export type EpisodeNeighbours = {
  previous?: EpisodeTarget;
  next?: EpisodeTarget;
  seasonEpisodeCount: number;
};

/**
 * The episodes either side of the current one. Steps across season
 * boundaries instead of clamping to the current season, and skips seasons
 * without episodes so an arrow never lands on an empty one.
 */
export function toEpisodeNeighbours({
  season,
  episode,
  seasons,
}: EpisodeNeighboursProps): EpisodeNeighbours {
  const ordered = seasons
    .filter((entry) => entry.episodes.count > 0)
    .sort((a, b) => a.number - b.number);
  const index = ordered.findIndex((entry) => entry.number === season);

  const current = index >= 0 ? ordered.at(index) : undefined;
  const seasonEpisodeCount = current?.episodes.count ?? 0;
  const previousSeason = index > 0 ? ordered.at(index - 1) : undefined;
  const nextSeason = index >= 0 ? ordered.at(index + 1) : undefined;

  const previous =
    episode > 1
      ? { season, episode: episode - 1 }
      : previousSeason && {
          season: previousSeason.number,
          episode: previousSeason.episodes.count,
        };

  const next =
    episode < seasonEpisodeCount
      ? { season, episode: episode + 1 }
      : nextSeason && { season: nextSeason.number, episode: 1 };

  return { previous, next, seasonEpisodeCount };
}
