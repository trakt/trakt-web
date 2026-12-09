import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { EpisodeActivityHistoryMappedMock } from '$mocks/data/users/mapped/EpisodeActivityHistoryMappedMock.ts';
import { MovieActivityHistoryMappedMock } from '$mocks/data/users/mapped/MovieActivityHistoryMappedMock.ts';
import { UserWatchingMappedMock } from '$mocks/data/users/mapped/UserWatchingMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toWatchedItem } from './toWatchedItem.ts';

describe('util: toWatchedItem', () => {
  it('should read a playing movie and link to the movie page', () => {
    expect(toWatchedItem(UserWatchingMappedMock)).toEqual({
      type: 'movie',
      title: MovieHereticMappedMock.title,
      href: expect.stringContaining(`/movies/${MovieHereticMappedMock.slug}`),
    });
  });

  it('should read a playing episode as its show and episode numbers', () => {
    const item = toWatchedItem({
      ...UserWatchingMappedMock,
      type: 'episode',
      show: ShowSiloMappedMock,
      media: EpisodeSiloMappedMock,
    });

    expect(item).toEqual({
      type: 'episode',
      title: ShowSiloMappedMock.title,
      season: EpisodeSiloMappedMock.season,
      number: EpisodeSiloMappedMock.number,
      href: expect.stringContaining(`/shows/${ShowSiloMappedMock.slug}`),
    });
  });

  it('should read a history episode the same way as a playing one', () => {
    const [entry] = EpisodeActivityHistoryMappedMock;
    if (!entry) throw new Error('missing history mock');

    expect(toWatchedItem(entry)).toMatchObject({
      type: 'episode',
      title: entry.show.title,
      season: entry.episode.season,
      number: entry.episode.number,
    });
  });

  it('should read a history movie the same way as a playing one', () => {
    const [entry] = MovieActivityHistoryMappedMock;
    if (!entry) throw new Error('missing history mock');

    expect(toWatchedItem(entry)).toMatchObject({
      type: 'movie',
      title: entry.movie.title,
    });
  });
});
