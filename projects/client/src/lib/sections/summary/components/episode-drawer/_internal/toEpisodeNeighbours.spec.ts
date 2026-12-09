import type { Season } from '$lib/requests/models/Season.ts';
import { describe, expect, it } from 'vitest';
import { toEpisodeNeighbours } from './toEpisodeNeighbours.ts';

const toSeason = (number: number, count: number): Season => ({
  id: number,
  key: `season-${number}`,
  number,
  episodes: { count, aired: count },
  airDate: new Date('2024-01-01T00:00:00Z'),
  totalRuntime: count * 50,
});

const seasons = [
  toSeason(0, 0),
  toSeason(2, 8),
  toSeason(1, 10),
  toSeason(3, 6),
];

describe('util: toEpisodeNeighbours', () => {
  it('should step within the season', () => {
    const result = toEpisodeNeighbours({ season: 2, episode: 4, seasons });

    expect(result).to.deep.equal({
      previous: { season: 2, episode: 3 },
      next: { season: 2, episode: 5 },
      seasonEpisodeCount: 8,
    });
  });

  it('should step back into the previous season from its first episode', () => {
    const result = toEpisodeNeighbours({ season: 2, episode: 1, seasons });

    expect(result.previous).to.deep.equal({ season: 1, episode: 10 });
  });

  it('should step forward into the next season from its last episode', () => {
    const result = toEpisodeNeighbours({ season: 2, episode: 8, seasons });

    expect(result.next).to.deep.equal({ season: 3, episode: 1 });
  });

  it('should stop at the ends of the show', () => {
    expect(
      toEpisodeNeighbours({ season: 1, episode: 1, seasons }).previous,
    ).to.equal(undefined);
    expect(
      toEpisodeNeighbours({ season: 3, episode: 6, seasons }).next,
    ).to.equal(undefined);
  });

  it('should skip seasons without episodes', () => {
    const withEmptyMiddle = [toSeason(1, 2), toSeason(2, 0), toSeason(3, 2)];

    expect(
      toEpisodeNeighbours({ season: 1, episode: 2, seasons: withEmptyMiddle })
        .next,
    ).to.deep.equal({ season: 3, episode: 1 });
  });

  it('should offer nothing for an unknown season', () => {
    expect(
      toEpisodeNeighbours({ season: 9, episode: 1, seasons }),
    ).to.deep.equal({
      previous: undefined,
      next: undefined,
      seasonEpisodeCount: 0,
    });
  });
});
