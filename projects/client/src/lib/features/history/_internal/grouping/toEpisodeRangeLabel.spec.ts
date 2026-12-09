import type { EpisodeActivityHistory } from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';
import { EpisodeActivityHistoryMappedMock } from '$mocks/data/users/mapped/EpisodeActivityHistoryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toEpisodeRangeLabel } from './toEpisodeRangeLabel.ts';

const [base] = EpisodeActivityHistoryMappedMock;

const entries = (...refs: Array<[number, number]>): EpisodeActivityHistory[] =>
  refs.map(([season, number], index) => ({
    ...base!,
    key: `e-${index}`,
    episode: { ...base!.episode, season, number },
  }));

describe('util: toEpisodeRangeLabel', () => {
  it('should show a consecutive run in one season as a range', () => {
    expect(toEpisodeRangeLabel(entries([1, 7], [1, 6], [1, 5]))).toBe(
      'S1 · E5–E7',
    );
  });

  it('should list episodes that are not consecutive', () => {
    expect(toEpisodeRangeLabel(entries([1, 7], [1, 5]))).toBe('S1 E5, E7');
    expect(toEpisodeRangeLabel(entries([1, 7], [1, 4], [1, 2]))).toBe(
      'S1 E2, E4, E7',
    );
  });

  it('should show first and last when the stack spans seasons', () => {
    expect(toEpisodeRangeLabel(entries([2, 1], [1, 10], [1, 9]))).toBe(
      'S1 E9 – S2 E1',
    );
  });

  it('should count a rewatch of the same episode once', () => {
    expect(toEpisodeRangeLabel(entries([1, 6], [1, 5], [1, 5]))).toBe(
      'S1 · E5–E6',
    );
    expect(toEpisodeRangeLabel(entries([1, 5], [1, 5]))).toBe('S1 · E5');
  });
});
