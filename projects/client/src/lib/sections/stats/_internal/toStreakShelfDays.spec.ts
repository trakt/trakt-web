import { EpisodeActivityHistoryMappedMock } from '$mocks/data/users/mapped/EpisodeActivityHistoryMappedMock.ts';
import { MovieActivityHistoryMappedMock } from '$mocks/data/users/mapped/MovieActivityHistoryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { computeStreakWeek } from './computeStreakWeek.ts';
import { toStreakShelfDays } from './toStreakShelfDays.ts';

const now = new Date(2026, 10, 5, 12);

const at = (offset: number, hour: number) =>
  new Date(2026, 10, 5 + offset, hour);

const episode = EpisodeActivityHistoryMappedMock[0];
const movie = MovieActivityHistoryMappedMock[0];

describe('util: toStreakShelfDays', () => {
  const week = computeStreakWeek({
    movieDates: [at(-1, 21)],
    episodeDates: [at(-1, 20), at(-3, 20)],
    now,
    locale: 'en',
  });

  const entries = [
    { ...episode, key: 'episode-early', watchedAt: at(-1, 20) },
    { ...movie, key: 'movie-late', watchedAt: at(-1, 21) },
    { ...episode, key: 'episode-today', watchedAt: at(0, 9) },
  ];

  const days = toStreakShelfDays({ week, entries });

  it('should keep one entry per day of the week', () => {
    expect(days).toHaveLength(7);
    expect(days.map((day) => day.date.getDate())).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ]);
  });

  it('should group the week history by day, latest first', () => {
    const yesterday = days.find((day) => day.date.getDate() === 4);

    expect(yesterday?.count).toBe(2);
    expect(yesterday?.isDone).toBe(true);
    expect(yesterday?.items.map((item) => item.key)).toEqual([
      'movie-late',
      'episode-early',
    ]);
  });

  it('should link every item to its own history page', () => {
    const yesterday = days.find((day) => day.date.getDate() === 4);
    const [movieItem, episodeItem] = yesterday?.items ?? [];

    expect(movieItem?.href).toBe(`/history/movies/${movie.movie.slug}`);
    expect(movieItem?.poster).toBe(movie.movie.poster.url.thumb);
    expect(episodeItem?.href).toBe(
      `/history/shows/${episode.show.slug}/seasons/${episode.episode.season}/episodes/${episode.episode.number}`,
    );
    expect(episodeItem?.poster).toBe(episode.show.poster.url.thumb);
  });

  it('should count watches from the week history and mark today done', () => {
    const today = days.find((day) => day.isToday);

    expect(today?.count).toBe(1);
    expect(today?.isDone).toBe(true);
  });

  it('should fall back to the watched-list count when the history has nothing for a day', () => {
    const threeDaysAgo = days.find((day) => day.date.getDate() === 2);

    expect(threeDaysAgo?.items).toEqual([]);
    expect(threeDaysAgo?.count).toBe(1);
    expect(threeDaysAgo?.isDone).toBe(true);
  });

  it('should leave future days empty', () => {
    const tomorrow = days.find((day) => day.date.getDate() === 6);

    expect(tomorrow?.isFuture).toBe(true);
    expect(tomorrow?.isDone).toBe(false);
    expect(tomorrow?.count).toBe(0);
  });
});
