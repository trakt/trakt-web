import { time } from '$lib/utils/timing/time.ts';
import { describe, expect, it } from 'vitest';
import { toRemainingClock } from './toRemainingClock.ts';

const START = new Date('2026-11-18T20:00:00Z');

const remaining = (playMinutes: number, elapsedSeconds: number) =>
  toRemainingClock({
    startedAt: START,
    expiresAt: new Date(START.getTime() + time.minutes(playMinutes)),
    now: START.getTime() + time.seconds(elapsedSeconds),
  });

describe('util: toRemainingClock', () => {
  it('should count down minutes and seconds with a leading minus', () => {
    expect(remaining(58, 19 * 60 + 48)).toBe('-38:12');
  });

  it('should add hours for a long play', () => {
    expect(remaining(130, 57 * 60 + 57)).toBe('-1:12:03');
  });

  it('should stop at zero once the play has run out', () => {
    expect(remaining(30, 45 * 60)).toBe('-0:00');
  });
});
