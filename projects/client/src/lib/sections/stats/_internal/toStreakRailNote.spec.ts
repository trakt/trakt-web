import { describe, expect, it } from 'vitest';
import { toStreakRailNote } from './toStreakRailNote.ts';

const startDate = new Date(2024, 0, 1);
const bestEndDate = new Date(2023, 2, 9);
const base = { startDate, bestEndDate, isTodayDone: true };

describe('util: toStreakRailNote', () => {
  it('should be idle without a streak', () => {
    expect(toStreakRailNote({ ...base, count: 0, best: 12 })).toEqual({
      type: 'idle',
      best: 12,
    });
  });

  it('should warn when today is still open', () => {
    expect(
      toStreakRailNote({
        ...base,
        count: 1204,
        best: 2000,
        isTodayDone: false,
      }),
    ).toEqual({ type: 'at-risk' });
  });

  it('should say the user is live while today is still open', () => {
    expect(
      toStreakRailNote({
        ...base,
        count: 3,
        best: 41,
        isTodayDone: false,
        isLive: true,
      }),
    ).toEqual({ type: 'live' });
  });

  it('should ignore live once today is done', () => {
    expect(
      toStreakRailNote({ ...base, count: 3, best: 41, isLive: true }),
    ).toEqual({ type: 'kept' });
  });

  it('should name the record when the open streak is the best', () => {
    expect(
      toStreakRailNote({
        ...base,
        count: 12345,
        best: 12345,
        isTodayDone: false,
      }),
    ).toEqual({ type: 'record-at-risk' });
  });

  it('should count down to a fixed milestone within ten days', () => {
    expect(toStreakRailNote({ ...base, count: 992, best: 992 })).toEqual({
      type: 'milestone',
      days: 8,
      milestone: 1000,
    });
  });

  it('should step milestones by a thousand past the first thousand', () => {
    expect(toStreakRailNote({ ...base, count: 2995, best: 2995 })).toEqual({
      type: 'milestone',
      days: 5,
      milestone: 3000,
    });
  });

  it('should count down to the best when it is within reach', () => {
    expect(toStreakRailNote({ ...base, count: 60, best: 66 })).toEqual({
      type: 'near-best',
      days: 6,
      best: 66,
      bestEndDate,
    });
  });

  it('should settle on the record', () => {
    expect(toStreakRailNote({ ...base, count: 247, best: 247 })).toEqual({
      type: 'record',
      startDate,
    });
  });

  it('should fall back to kept for today', () => {
    expect(toStreakRailNote({ ...base, count: 12, best: 300 })).toEqual({
      type: 'kept',
    });
  });
});
