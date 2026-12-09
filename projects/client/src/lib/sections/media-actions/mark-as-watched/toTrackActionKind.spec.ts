import { describe, expect, it } from 'vitest';
import { toTrackActionKind } from './toTrackActionKind.ts';

describe('util: toTrackActionKind', () => {
  it('should manage progress when the title has a watch state', () => {
    expect(
      toTrackActionKind({
        hasWatchState: true,
        isWatched: true,
        isWatchAgainEnabled: true,
      }),
    ).toBe('manage');
  });

  it('should watch an unwatched title', () => {
    expect(
      toTrackActionKind({
        hasWatchState: false,
        isWatched: false,
        isWatchAgainEnabled: true,
      }),
    ).toBe('watch');
  });

  it('should remove a watched title when watch again is off', () => {
    expect(
      toTrackActionKind({
        hasWatchState: false,
        isWatched: true,
        isWatchAgainEnabled: false,
      }),
    ).toBe('remove');
  });

  it('should offer watch again for a watched title when it is on', () => {
    expect(
      toTrackActionKind({
        hasWatchState: false,
        isWatched: true,
        isWatchAgainEnabled: true,
      }),
    ).toBe('watch-again');
  });
});
