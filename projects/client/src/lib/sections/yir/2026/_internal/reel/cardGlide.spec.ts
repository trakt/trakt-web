import { describe, expect, it } from 'vitest';
import { cardGlide } from './cardGlide.ts';

describe('cardGlide', () => {
  it('should move the card down to the middle of the free area', () => {
    expect(
      cardGlide({
        areaTop: 100,
        areaBottom: 900,
        cardTop: 100,
        cardBottom: 500,
      }),
    ).toBe(200);
  });

  it('should not move a card that is already centred or lower', () => {
    expect(
      cardGlide({
        areaTop: 100,
        areaBottom: 900,
        cardTop: 300,
        cardBottom: 700,
      }),
    ).toBe(0);
    expect(
      cardGlide({
        areaTop: 100,
        areaBottom: 900,
        cardTop: 400,
        cardBottom: 800,
      }),
    ).toBe(0);
  });

  it('should not move a card that is not laid out', () => {
    expect(
      cardGlide({ areaTop: 100, areaBottom: 900, cardTop: 0, cardBottom: 0 }),
    ).toBe(0);
  });
});
