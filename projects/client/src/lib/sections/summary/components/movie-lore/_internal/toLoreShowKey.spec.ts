import { MovieLoreVipMappedMock } from '$mocks/data/summary/movie-lore/mapped/MovieLoreVipMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toLoreShowKey } from './toLoreShowKey.ts';

const SHOW = {
  id: 85271,
  slug: 'wandavision',
  title: 'WandaVision',
  year: 2021,
  poster: null,
};

describe('util: toLoreShowKey', () => {
  it('should be empty when the lore lists no shows', () => {
    expect(toLoreShowKey(MovieLoreVipMappedMock)).toBe('');
  });

  it('should change when the listed shows change', () => {
    expect(
      toLoreShowKey({
        ...MovieLoreVipMappedMock,
        previouslyShows: [{ show: SHOW, summary: 'Westview.' }],
      }),
    ).toBe('85271');
  });
});
