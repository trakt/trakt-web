import type { UserRatings } from '$lib/features/auth/queries/currentUserRatingsQuery.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloSeasonsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloSeasonsMappedMock.ts';
import { describe, expect, it, vi } from 'vitest';
import type { DelightMoment } from '../models/DelightMoment.ts';
import { createDelightStage } from './createDelightStage.ts';

const WATCHED_AT = new Date('2024-11-14T20:00:00.000Z');
const SEASON_LENGTH = 10;

const finale = {
  ...EpisodeSiloMappedMock,
  id: SEASON_LENGTH,
  season: 1,
  number: SEASON_LENGTH,
  type: 'season_finale' as const,
};

const toEpisodes = (ids: number[], season = 1) =>
  ids.map((episodeId) => ({
    season,
    episodeId,
    plays: 1,
    watchedAt: WATCHED_AT,
    firstWatchedAt: WATCHED_AT,
  }));

const range = (length: number, start = 1) =>
  Array.from({ length }, (_, index) => index + start);

const toHistory = ({
  episodes = [],
  movies = [],
  otherEpisodes = 0,
}: {
  episodes?: ReturnType<typeof toEpisodes>;
  movies?: number[];
  otherEpisodes?: number;
} = {}): UserHistory => {
  const toShow = (id: number, list: ReturnType<typeof toEpisodes>) => ({
    id,
    watchedAt: WATCHED_AT,
    watchedDates: [],
    episodes: list,
    playsPerSeason: list.reduce(
      (acc, { season }) => acc.set(season, (acc.get(season) ?? 0) + 1),
      new Map<number, number>(),
    ),
  });

  return {
    movies: new Map(
      movies.map((id) => [
        id,
        { id, plays: 1, watchedAt: WATCHED_AT, watchedDates: [WATCHED_AT] },
      ]),
    ),
    shows: new Map([
      [ShowSiloMappedMock.id, toShow(ShowSiloMappedMock.id, episodes)],
      [1, toShow(1, toEpisodes(range(otherEpisodes, 1000)))],
    ]),
  } as UserHistory;
};

const EMPTY_RATINGS = {
  movies: new Map(),
  shows: new Map(),
  seasons: new Map(),
  episodes: new Map(),
} as UserRatings;

type SetupProps = {
  history?: UserHistory | null;
  ratings?: UserRatings;
  seasons?: ReadonlyArray<Season>;
  hasRatingPrompts?: boolean;
};

function setup({
  history = toHistory(),
  ratings = EMPTY_RATINGS,
  seasons = ShowSiloSeasonsMappedMock,
  hasRatingPrompts = true,
}: SetupProps = {}) {
  const moments: DelightMoment[] = [];
  const claimed = new Set<string>();
  const fetchSeasons = vi.fn(() => Promise.resolve(seasons));

  const stage = createDelightStage({
    getHistory: () => history,
    getRatings: () => ratings,
    hasRatingPrompts: () => hasRatingPrompts,
    fetchSeasons,
    claim: (key) => !claimed.has(key) && Boolean(claimed.add(key)),
    emit: (moment) => moments.push(moment),
    isMotionReduced: () => false,
    wait: () => Promise.resolve(),
  });

  const watchEpisode = (media = finale) => {
    const onSaved = vi.fn();
    return stage
      .onWatched({
        target: { type: 'episode', media, show: ShowSiloMappedMock },
        onSaved,
      })
      .then(() => onSaved.mock.calls.flat());
  };

  const watchMovie = () =>
    stage.onWatched({
      target: { type: 'movie', media: MovieHereticMappedMock },
    });

  const typesOf = () => moments.map(({ type }) => type);

  return { stage, moments, typesOf, watchEpisode, watchMovie, fetchSeasons };
}

describe('util: createDelightStage', () => {
  describe('for a new episode', () => {
    it('should play the ticks and nothing bigger', async () => {
      const { watchEpisode, typesOf, moments } = setup();

      const effects = await watchEpisode({ ...finale, id: 1, number: 1 });

      expect(effects).toEqual(['checked']);
      expect(typesOf()).toEqual(['checked', 'saved']);
      expect(moments.at(-1)).toMatchObject({
        type: 'saved',
        isOutranked: false,
      });
    });

    it('should not ask for the seasons in the middle of a season', async () => {
      const { watchEpisode, fetchSeasons } = setup({
        history: toHistory({ episodes: toEpisodes([1, 2]) }),
      });

      await watchEpisode({
        ...finale,
        id: 3,
        number: 3,
        type: 'standard' as never,
      });

      expect(fetchSeasons).not.toHaveBeenCalled();
    });

    it('should stay quiet for bulk marks', async () => {
      const { stage, moments } = setup();

      await stage.onWatched({
        target: { type: 'episode', media: [finale], show: ShowSiloMappedMock },
      });

      expect(moments).toEqual([]);
    });
  });

  describe('for a finished season', () => {
    const almostDone = toHistory({ episodes: toEpisodes(range(9)) });

    it('should offer to rate it and name the next season', async () => {
      const { watchEpisode, moments } = setup({ history: almostDone });

      await watchEpisode();

      expect(moments.at(-1)).toMatchObject({
        type: 'season',
        season: { number: 1 },
        nextSeason: { number: 2 },
        canRate: true,
        isQuiet: false,
      });
    });

    it('should count an episode the history has not caught up with yet', async () => {
      const { watchEpisode, moments } = setup({
        history: toHistory({ episodes: toEpisodes(range(8)) }),
      });

      await Promise.all([
        watchEpisode({ ...finale, id: 9, number: 9 }),
        watchEpisode(),
      ]);

      expect(moments.filter(({ type }) => type === 'season')).toHaveLength(1);
    });

    it('should play once per season', async () => {
      const { watchEpisode, typesOf } = setup({ history: almostDone });

      await watchEpisode();
      await watchEpisode();

      expect(typesOf().filter((type) => type === 'season')).toHaveLength(1);
    });

    it('should not name a next season that has not started', async () => {
      const { watchEpisode, moments } = setup({
        history: almostDone,
        seasons: ShowSiloSeasonsMappedMock.filter(({ number }) => number !== 2),
      });

      await watchEpisode();

      expect(moments.at(-1)).toMatchObject({ nextSeason: null });
    });

    it('should wait until every episode of the season has aired', async () => {
      const { watchEpisode, typesOf } = setup({
        history: almostDone,
        seasons: ShowSiloSeasonsMappedMock.map((season) => ({
          ...season,
          episodes: { count: SEASON_LENGTH, aired: SEASON_LENGTH - 1 },
        })),
      });

      await watchEpisode();

      expect(typesOf()).not.toContain('season');
    });

    it('should not ask when rating prompts are turned off', async () => {
      const { watchEpisode, moments } = setup({
        history: almostDone,
        hasRatingPrompts: false,
      });

      await watchEpisode();

      expect(moments.at(-1)).toMatchObject({ type: 'season', canRate: false });
    });

    it('should not ask for a season that is already rated', async () => {
      const seasonId = ShowSiloSeasonsMappedMock.at(0)?.id ?? 0;
      const { watchEpisode, moments } = setup({
        history: almostDone,
        ratings: {
          ...EMPTY_RATINGS,
          seasons: new Map([[seasonId, { rating: 8 }]]),
        } as UserRatings,
      });

      await watchEpisode();

      expect(moments.at(-1)).toMatchObject({ type: 'season', canRate: false });
    });
  });

  describe('for a big number', () => {
    it('should beat the season, whose card still opens quietly', async () => {
      const { watchEpisode, typesOf, moments } = setup({
        history: toHistory({
          episodes: toEpisodes(range(9)),
          otherEpisodes: 90,
        }),
      });

      await watchEpisode();

      expect(typesOf()).toEqual(['checked', 'saved', 'milestone', 'season']);
      expect(moments.at(1)).toMatchObject({
        type: 'saved',
        isOutranked: true,
      });
      expect(moments.at(-1)).toMatchObject({ isQuiet: true });
    });

    it('should count titles saved right after each other', async () => {
      const { watchEpisode, moments } = setup({
        history: toHistory({ otherEpisodes: 98 }),
      });

      await watchEpisode({ ...finale, id: 1, number: 1 });
      await watchEpisode({ ...finale, id: 2, number: 2 });

      expect(moments.find(({ type }) => type === 'milestone')).toMatchObject({
        milestone: { type: 'episode', count: 100 },
      });
    });

    it('should count movies on their own', async () => {
      const { watchMovie, moments } = setup({
        history: toHistory({ movies: range(99) }),
      });

      await watchMovie();

      expect(moments.at(-1)).toMatchObject({
        type: 'milestone',
        milestone: { type: 'movie', count: 100 },
      });
    });

    it('should stay quiet while the history is still loading', async () => {
      const { watchMovie, typesOf } = setup({ history: null });

      await watchMovie();

      expect(typesOf()).toEqual(['saved']);
    });
  });

  describe('for a title that was already watched', () => {
    const seen = toHistory({ movies: [MovieHereticMappedMock.id] });

    it('should look back at the first time', async () => {
      const { watchMovie, moments } = setup({
        history: seen,
        ratings: {
          ...EMPTY_RATINGS,
          movies: new Map([[MovieHereticMappedMock.id, { rating: 8 }]]),
        } as UserRatings,
      });

      await watchMovie();

      expect(moments.find(({ type }) => type === 'rewatch')).toMatchObject({
        plays: 2,
        firstWatchedAt: WATCHED_AT,
        rating: 8,
      });
    });

    it('should leave out a first time with an unknown date', async () => {
      const id = MovieHereticMappedMock.id;
      const movie = {
        id,
        plays: 1,
        watchedAt: new Date(0),
        watchedDates: [new Date(0)],
      };
      const { watchMovie, moments } = setup({
        history: { ...toHistory(), movies: new Map([[id, movie]]) },
      });

      await watchMovie();

      expect(moments.find(({ type }) => type === 'rewatch')).toMatchObject({
        firstWatchedAt: null,
      });
    });

    it('should play once per title', async () => {
      const { watchMovie, typesOf } = setup({ history: seen });

      await watchMovie();
      await watchMovie();

      expect(typesOf().filter((type) => type === 'rewatch')).toHaveLength(1);
    });

    it('should play the ticks again for the rest of a show', async () => {
      const { watchEpisode } = setup({
        history: toHistory({ episodes: toEpisodes([1, 2]) }),
      });

      expect(await watchEpisode({ ...finale, id: 1 })).toEqual(['rewatched']);
      expect(await watchEpisode({ ...finale, id: 2 })).toEqual(['checked']);
    });
  });

  it('should pass on a single title added to the watchlist', () => {
    const { stage, moments } = setup();

    stage.onWatchlisted({ type: 'movie', media: MovieHereticMappedMock });
    stage.onWatchlisted({ type: 'movie', media: [MovieHereticMappedMock] });

    expect(moments).toEqual([
      { type: 'watchlisted', media: MovieHereticMappedMock },
    ]);
  });
});
