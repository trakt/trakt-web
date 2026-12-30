import { describe, expect, it } from 'vitest';
import { toMediaReactionsPath } from './toMediaReactionsPath.ts';

describe('util: toMediaReactionsPath', () => {
  it('should build the path of a title', () => {
    expect(toMediaReactionsPath('movie', 'heretic-2024')).toBe(
      '/v3/movies/heretic-2024/reactions',
    );
  });

  it('should keep the slug in its own segment', () => {
    expect(toMediaReactionsPath('show', 'one/two?a=1')).toBe(
      '/v3/shows/one%2Ftwo%3Fa=1/reactions',
    );
  });
});
