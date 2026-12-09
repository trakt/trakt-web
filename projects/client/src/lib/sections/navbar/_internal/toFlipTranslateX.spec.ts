import { describe, expect, it } from 'vitest';
import { toFlipTranslateX } from './toFlipTranslateX.ts';

describe('util: toFlipTranslateX', () => {
  it('should be zero without a measurement before', () => {
    expect(
      toFlipTranslateX({ before: null, after: { left: 10, width: 100 } }),
    ).toBe(0);
  });

  it('should be zero when either box is empty', () => {
    expect(
      toFlipTranslateX({
        before: { left: 0, width: 0 },
        after: { left: 10, width: 100 },
      }),
    ).toBe(0);
  });

  it('should invert the move so the element starts where it was', () => {
    expect(
      toFlipTranslateX({
        before: { left: 500, width: 100 },
        after: { left: 200, width: 100 },
      }),
    ).toBe(300);
  });

  it('should ignore sub-pixel moves', () => {
    expect(
      toFlipTranslateX({
        before: { left: 200.4, width: 100 },
        after: { left: 200, width: 100 },
      }),
    ).toBe(0);
  });
});
