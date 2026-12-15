import { describe, expect, it } from 'vitest';
import { railProgress } from './railProgress.ts';

const rail = { scrollWidth: 1000, clientWidth: 300, step: 100 };

describe('railProgress', () => {
  it('should return null when the rail does not overflow', () => {
    expect(railProgress({ ...rail, scrolled: 0, scrollWidth: 300 })).toBeNull();
  });

  it('should count one page per card stop', () => {
    expect(railProgress({ ...rail, scrolled: 0 })).toEqual({
      pages: 8,
      active: 0,
    });
  });

  it('should move one page per card scrolled', () => {
    expect(railProgress({ ...rail, scrolled: 100 })).toEqual({
      pages: 8,
      active: 1,
    });
  });

  it('should add a final stop when the end falls between cards', () => {
    const uneven = { ...rail, scrollWidth: 1050 };

    expect(railProgress({ ...uneven, scrolled: 700 })).toEqual({
      pages: 9,
      active: 7,
    });
    expect(railProgress({ ...uneven, scrolled: 750 })).toEqual({
      pages: 9,
      active: 8,
    });
  });

  it('should keep a start and end dot when the rail barely overflows', () => {
    const short = { scrollWidth: 328, clientWidth: 320, step: 152 };

    expect(railProgress({ ...short, scrolled: 0 })).toEqual({
      pages: 2,
      active: 0,
    });
    expect(railProgress({ ...short, scrolled: 8 })).toEqual({
      pages: 2,
      active: 1,
    });
  });

  it('should give the last card stop its own dot when the end falls just past it', () => {
    const nearlyEven = { ...rail, scrollWidth: 1010 };

    expect(railProgress({ ...nearlyEven, scrolled: 600 })).toEqual({
      pages: 9,
      active: 6,
    });
    expect(railProgress({ ...nearlyEven, scrolled: 700 })).toEqual({
      pages: 9,
      active: 7,
    });
    expect(railProgress({ ...nearlyEven, scrolled: 710 })).toEqual({
      pages: 9,
      active: 8,
    });
  });

  it('should treat negative rtl scroll offsets like positive ones', () => {
    expect(railProgress({ ...rail, scrolled: -200 })).toEqual({
      pages: 8,
      active: 2,
    });
  });
});
