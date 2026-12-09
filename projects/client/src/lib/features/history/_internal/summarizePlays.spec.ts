import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { EpisodeActivityHistoryMappedMock } from '$mocks/data/users/mapped/EpisodeActivityHistoryMappedMock.ts';
import { MovieActivityHistoryMappedMock } from '$mocks/data/users/mapped/MovieActivityHistoryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { summarizePlays } from './summarizePlays.ts';

const [episodeBase] = EpisodeActivityHistoryMappedMock;
const [movieBase] = MovieActivityHistoryMappedMock;

const episode = (runtime: number): HistoryEntry => ({
  ...episodeBase!,
  episode: { ...episodeBase!.episode, runtime },
});

const movie = (runtime: number): HistoryEntry => ({
  ...movieBase!,
  movie: { ...movieBase!.movie, runtime },
});

describe('util: summarizePlays', () => {
  it('should return zeros for an empty day', () => {
    expect(summarizePlays([])).toEqual({ plays: 0, minutes: 0 });
  });

  it('should sum runtimes of a movie and episode mix', () => {
    expect(summarizePlays([movie(90), episode(47)])).toEqual({
      plays: 2,
      minutes: 137,
    });
  });

  it('should count a play without a runtime as zero minutes', () => {
    expect(summarizePlays([episode(Number.NaN), episode(30)])).toEqual({
      plays: 2,
      minutes: 30,
    });
  });

  it('should total a week of several days, skipping empty ones', () => {
    const week = [
      { items: [episode(45), episode(45)] },
      { items: [] },
      { items: [movie(100)] },
      { items: [] },
    ];

    expect(summarizePlays(week.flatMap((day) => day.items))).toEqual({
      plays: 3,
      minutes: 190,
    });
  });
});
