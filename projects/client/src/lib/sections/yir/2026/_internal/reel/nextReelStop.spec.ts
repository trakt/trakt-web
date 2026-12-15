import { describe, expect, it } from 'vitest';
import { nextReelStop } from './nextReelStop.ts';

const stops = [0, 700, 2300, 3100];

describe('util: nextReelStop', () => {
  it('should move to the following stop', () => {
    expect(nextReelStop({ stops, from: 700, isForward: true })).toBe(2300);
  });

  it('should move to the previous stop', () => {
    expect(nextReelStop({ stops, from: 700, isForward: false })).toBe(0);
  });

  it('should go to the nearest stop ahead from between two stops', () => {
    expect(nextReelStop({ stops, from: 1200, isForward: true })).toBe(2300);
    expect(nextReelStop({ stops, from: 1200, isForward: false })).toBe(700);
  });

  it('should treat a position a pixel off a stop as that stop', () => {
    expect(nextReelStop({ stops, from: 699, isForward: true })).toBe(2300);
  });

  it('should return null past the last or first stop', () => {
    expect(nextReelStop({ stops, from: 3100, isForward: true })).toBeNull();
    expect(nextReelStop({ stops, from: 0, isForward: false })).toBeNull();
  });
});
