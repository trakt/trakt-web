import { describe, expect, it } from 'vitest';
import { chapterFills } from './chapterFills.ts';

const ends = [100, 300, 600];

describe('util: chapterFills', () => {
  it('should be empty at the start of the reel', () => {
    expect(chapterFills({ ends, position: 0 })).toEqual([0, 0, 0]);
  });

  it('should fill each chapter between the previous stop and its own', () => {
    expect(chapterFills({ ends, position: 200 })).toEqual([1, 0.5, 0]);
  });

  it('should fill a chapter completely once it lands on its stop', () => {
    expect(chapterFills({ ends, position: 300 })).toEqual([1, 1, 0]);
  });

  it('should fill every chapter at the end of the reel', () => {
    expect(chapterFills({ ends, position: 600 })).toEqual([1, 1, 1]);
  });

  it('should fill a chapter when the scroll lands a subpixel short', () => {
    expect(chapterFills({ ends, position: 599.5 })).toEqual([1, 1, 1]);
  });

  it('should fill a chapter that shares its stop with the previous one', () => {
    expect(chapterFills({ ends: [100, 100], position: 100 })).toEqual([1, 1]);
  });
});
