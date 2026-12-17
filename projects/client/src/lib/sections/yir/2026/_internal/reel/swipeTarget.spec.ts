import { describe, expect, it } from 'vitest';
import { swipeTarget } from './swipeTarget.ts';

const stops = [0, 2500, 4200, 9000];

describe('util: swipeTarget', () => {
  it('should page to the next stop on a short swipe forward', () => {
    expect(swipeTarget({ stops, from: 2500, to: 2560 })).toBe(4200);
  });

  it('should page to the previous stop on a short swipe back', () => {
    expect(swipeTarget({ stops, from: 2500, to: 2440 })).toBe(0);
  });

  it('should page only one stop however far the swipe goes', () => {
    expect(swipeTarget({ stops, from: 0, to: 5000 })).toBe(2500);
  });

  it('should settle back on the current stop after a tiny drag', () => {
    expect(swipeTarget({ stops, from: 2500, to: 2510 })).toBe(2500);
  });

  it('should page from between stops in the swipe direction', () => {
    expect(swipeTarget({ stops, from: 3000, to: 3100 })).toBe(4200);
  });

  it('should stay on the last stop when swiping past the end', () => {
    expect(swipeTarget({ stops, from: 9000, to: 9100 })).toBe(9000);
  });
});
