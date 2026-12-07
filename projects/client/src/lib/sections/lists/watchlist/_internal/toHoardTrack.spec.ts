import { describe, expect, it } from 'vitest';
import { toHoardTrack } from './toHoardTrack.ts';

const NOW = new Date('2026-12-07T00:00:00Z');
const NIGHT = 120;

describe('toHoardTrack', () => {
  it('runs the track to the end of the current level', () => {
    const track = toHoardTrack({
      tier: 'marathoner',
      minutes: 730 * NIGHT,
      minutesPerNight: NIGHT,
      now: NOW,
    });
    expect(track.progress).toBeCloseTo(730 / 1825);
    expect(track.end.getUTCFullYear()).toBe(2031);
  });

  it('ends on the finish date for legendary', () => {
    const track = toHoardTrack({
      tier: 'legendary',
      minutes: 20_000 * NIGHT,
      minutesPerNight: NIGHT,
      now: NOW,
    });
    expect(track.progress).toBe(1);
  });
});
