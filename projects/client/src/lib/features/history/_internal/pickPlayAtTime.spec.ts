import { describe, expect, it } from 'vitest';
import { pickPlayAtTime } from './pickPlayAtTime.ts';

const target = new Date('2025-11-21T20:00:00.000Z');

describe('util: pickPlayAtTime', () => {
  it('should pick the play closest to the target time', () => {
    const plays = [
      { id: 1, watchedAt: new Date('2025-11-21T20:05:00.000Z') },
      { id: 2, watchedAt: new Date('2025-11-21T20:00:30.000Z') },
    ];

    expect(pickPlayAtTime({ plays, target, excludeId: 99 })).toBe(2);
  });

  it('should ignore the play that was replaced', () => {
    const plays = [
      { id: 7, watchedAt: target },
      { id: 8, watchedAt: new Date('2025-11-21T20:01:00.000Z') },
    ];

    expect(pickPlayAtTime({ plays, target, excludeId: 7 })).toBe(8);
  });

  it('should find nothing without plays', () => {
    expect(pickPlayAtTime({ plays: [], target, excludeId: 1 })).toBeUndefined();
  });
});
