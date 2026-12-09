import type { YirMostWatchedItem } from '$lib/requests/models/YirDetail.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { compareYirCrew } from './compareYirCrew.ts';
import type { YirCrewPerson } from './YirCrewPerson.ts';

const show = (id: number, title = `Show ${id}`): YirMostWatchedItem => ({
  plays: 10,
  minutes: 400,
  entry: { ...ShowSiloMappedMock, id, key: `show:${id}`, title },
});

const movie = (id: number): YirMostWatchedItem => ({
  plays: 2,
  minutes: 200,
  entry: {
    ...MovieHereticMappedMock,
    id,
    key: `movie:${id}`,
    title: `Movie ${id}`,
  },
});

const person = ({
  name,
  hours,
  shows = [],
  movies = [],
}: {
  name: string;
  hours: number;
  shows?: ReadonlyArray<YirMostWatchedItem>;
  movies?: ReadonlyArray<YirMostWatchedItem>;
}): YirCrewPerson => ({
  name,
  avatar: null,
  hours,
  plays: hours,
  mostWatched: { shows, movies },
});

const me = person({
  name: 'Me',
  hours: 300,
  shows: [show(1), show(2), show(3)],
  movies: [movie(10)],
});

describe('util: compareYirCrew', () => {
  describe('ranking', () => {
    it('should sort everyone by hours, marking the viewer', () => {
      const { ranking } = compareYirCrew({
        me,
        crew: [
          person({ name: 'Low', hours: 100 }),
          person({ name: 'High', hours: 1000 }),
        ],
      });

      expect(ranking.map(({ name }) => name)).toEqual(['High', 'Me', 'Low']);
      expect(ranking.map(({ isMe }) => isMe)).toEqual([false, true, false]);
    });
  });

  describe('outWatched', () => {
    it('should count the crew with fewer hours', () => {
      const result = compareYirCrew({
        me,
        crew: [
          person({ name: 'Low', hours: 100 }),
          person({ name: 'High', hours: 1000 }),
        ],
      });

      expect(result.outWatched).toBe(1);
      expect(result.total).toBe(2);
    });

    it('should not count a tie', () => {
      const result = compareYirCrew({
        me,
        crew: [person({ name: 'Same', hours: 300 })],
      });

      expect(result.outWatched).toBe(0);
    });
  });

  describe('twin', () => {
    it('should pick the crew member sharing the most titles', () => {
      const { twin } = compareYirCrew({
        me,
        crew: [
          person({ name: 'One', hours: 1, shows: [show(1)] }),
          person({
            name: 'Two',
            hours: 1,
            shows: [show(2), show(3)],
            movies: [movie(10)],
          }),
        ],
      });

      expect(twin?.name).toBe('Two');
      expect(twin?.titles.map(({ key }) => key)).toEqual([
        'show:2',
        'show:3',
        'movie:10',
      ]);
    });

    it('should be null when nothing is shared', () => {
      const { twin } = compareYirCrew({
        me,
        crew: [person({ name: 'Other', hours: 1, shows: [show(99)] })],
      });

      expect(twin).toBeNull();
    });
  });

  describe('picks', () => {
    it('should give the number one title with its rank on my list', () => {
      const { picks } = compareYirCrew({
        me,
        crew: [person({ name: 'Fan', hours: 1, shows: [show(3, 'Third')] })],
      });

      expect(picks).toEqual([{ name: 'Fan', title: 'Third', rank: 3 }]);
    });

    it('should have no rank when it is not on my list', () => {
      const { picks } = compareYirCrew({
        me,
        crew: [person({ name: 'Fan', hours: 1, shows: [show(99, 'Unseen')] })],
      });

      expect(picks.at(0)?.rank).toBeNull();
    });

    it('should fall back to a movie without shows', () => {
      const { picks } = compareYirCrew({
        me,
        crew: [person({ name: 'Film', hours: 1, movies: [movie(10)] })],
      });

      expect(picks).toEqual([{ name: 'Film', title: 'Movie 10', rank: 1 }]);
    });

    it('should skip a crew member with nothing watched', () => {
      const { picks } = compareYirCrew({
        me,
        crew: [person({ name: 'Empty', hours: 0 })],
      });

      expect(picks).toEqual([]);
    });
  });
});
