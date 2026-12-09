import { describe, expect, it } from 'vitest';
import { toSeasonProgress } from './toSeasonProgress.ts';

const episode = (number: number, runtime: number, airDate: string) => ({
  number,
  runtime,
  airDate: new Date(airDate),
});

const episodes = [
  episode(3, 50, '2026-10-14T02:00:00Z'),
  episode(1, 55, '2026-09-30T02:00:00Z'),
  episode(2, 48, '2026-10-07T02:00:00Z'),
  episode(4, 60, '2026-11-04T02:00:00Z'),
];

describe('util: toSeasonProgress', () => {
  it('should measure watched over aired, ignoring what is still to come', () => {
    const result = toSeasonProgress({
      episodes,
      airedCount: 3,
      watchedEpisodeNumbers: new Set([1, 3]),
    });

    expect(result.fraction).to.be.closeTo(2 / 3, 0.0001);
  });

  it('should count what is left among the aired episodes only', () => {
    const result = toSeasonProgress({
      episodes,
      airedCount: 3,
      watchedEpisodeNumbers: new Set([1, 3]),
    });

    expect(result).to.include({
      aired: 3,
      watched: 2,
      left: 1,
      leftMinutes: 48,
      airedMinutes: 153,
      isCaughtUp: false,
    });
    expect(result.nextAirDate).to.deep.equal(new Date('2026-11-04T02:00:00Z'));
  });

  it('should be caught up once every aired episode is watched', () => {
    const result = toSeasonProgress({
      episodes,
      airedCount: 3,
      watchedEpisodeNumbers: new Set([1, 2, 3]),
    });

    expect(result.isCaughtUp).to.equal(true);
    expect(result.left).to.equal(0);
  });

  it('should not be caught up before anything has aired', () => {
    const result = toSeasonProgress({
      episodes,
      airedCount: 0,
      watchedEpisodeNumbers: new Set(),
    });

    expect(result.isCaughtUp).to.equal(false);
    expect(result.fraction).to.equal(0);
    expect(result.nextAirDate).to.deep.equal(new Date('2026-09-30T02:00:00Z'));
  });
});
