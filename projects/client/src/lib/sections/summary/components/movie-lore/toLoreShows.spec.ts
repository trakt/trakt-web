import { MovieLoreVipMappedMock } from '$mocks/data/summary/movie-lore/mapped/MovieLoreVipMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toLoreShows } from './toLoreShows.ts';

const [FILM] = MovieLoreVipMappedMock.earlier;
const SHOW_ONE = { ...FILM!, id: 1, slug: 'one', title: 'One' };
const SHOW_TWO = { ...FILM!, id: 2, slug: 'two', title: 'Two' };

const asRow = (show: typeof SHOW_ONE) => ({ show, summary: 'Recap.' });

describe('util: toLoreShows', () => {
  it('should be empty when the lore lists no shows', () => {
    expect(toLoreShows({ watchFirst: null, previouslyShows: [] })).toEqual([]);
  });

  it('should list the must-watch shows before the earlier ones', () => {
    expect(
      toLoreShows({
        watchFirst: {
          ...MovieLoreVipMappedMock.watchFirst!,
          shows: [SHOW_TWO],
        },
        previouslyShows: [asRow(SHOW_ONE)],
      }),
    ).toEqual([SHOW_TWO, SHOW_ONE]);
  });

  it('should list a show once when it is must-watch and earlier', () => {
    expect(
      toLoreShows({
        watchFirst: {
          ...MovieLoreVipMappedMock.watchFirst!,
          shows: [SHOW_ONE],
        },
        previouslyShows: [asRow(SHOW_ONE), asRow(SHOW_TWO)],
      }),
    ).toEqual([SHOW_ONE, SHOW_TWO]);
  });
});
