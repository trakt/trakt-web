import { describe, expect, it } from 'vitest';
import { toHoardLevelDown } from './toHoardLevelDown.ts';

describe('toHoardLevelDown', () => {
  it('should count a cozy list down to an empty list', () => {
    expect(
      toHoardLevelDown({ tier: 'cozy', nights: 18, itemCount: 16 }),
    ).toEqual({
      unit: 'nights',
      target: 'empty',
      count: 18,
      progress: 1 - 18 / 91,
    });
  });

  it('should count the nights until the list drops a tier', () => {
    const levelDown = toHoardLevelDown({
      tier: 'marathoner',
      nights: 473,
      itemCount: 300,
    });

    expect(levelDown).toEqual({
      unit: 'nights',
      target: 'binger',
      count: 109,
      progress: 364 / 473,
    });
  });

  it('should land in the lower tier after the counted nights', () => {
    const levelDown = toHoardLevelDown({
      tier: 'binger',
      nights: 91,
      itemCount: 50,
    });

    expect(levelDown).toMatchObject({ target: 'cozy', count: 1 });
  });

  it('should keep a far bigger list near the start of its bar', () => {
    const levelDown = toHoardLevelDown({
      tier: 'sabbatical',
      nights: 10950,
      itemCount: 3000,
    });

    expect(levelDown).toMatchObject({
      target: 'marathoner',
      count: 9126,
      progress: expect.closeTo(1824 / 10950),
    });
  });

  it('should count titles for a list over the item limit', () => {
    expect(
      toHoardLevelDown({ tier: 'legendary', nights: 9000, itemCount: 5312 }),
    ).toEqual({ unit: 'titles', count: 313 });
  });

  it('should leave out the bar for a list too long for any tier', () => {
    expect(
      toHoardLevelDown({ tier: 'legendary', nights: 15000, itemCount: 900 }),
    ).toEqual({
      unit: 'nights',
      target: 'sabbatical',
      count: 400,
      progress: null,
    });
  });
  it('should promise no way out of a list over both legendary limits', () => {
    expect(
      toHoardLevelDown({ tier: 'legendary', nights: 15000, itemCount: 5000 }),
    ).toBeNull();
  });
});
