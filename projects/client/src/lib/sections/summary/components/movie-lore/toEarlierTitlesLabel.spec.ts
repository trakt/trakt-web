import { MovieLoreVipMappedMock } from '$mocks/data/summary/movie-lore/mapped/MovieLoreVipMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toEarlierTitlesLabel } from './toEarlierTitlesLabel.ts';

const [FILM] = MovieLoreVipMappedMock.earlier;
const SHOW_ONE = { ...FILM!, id: 1, slug: 'one', title: 'One' };
const SHOW_TWO = { ...FILM!, id: 2, slug: 'two', title: 'Two' };

const NO_SHOWS = { watchFirst: null, previouslyShows: [] };

const asRow = (show: typeof SHOW_ONE) => ({ show, summary: 'Recap.' });

describe('util: toEarlierTitlesLabel', () => {
  it('should be empty without earlier films or shows', () => {
    expect(toEarlierTitlesLabel({ earlier: [], ...NO_SHOWS })).toBeNull();
  });

  it('should use the singular for one film', () => {
    expect(toEarlierTitlesLabel({ earlier: [FILM!], ...NO_SHOWS })).toBe(
      '1 earlier film',
    );
  });

  it('should use the plural for several films', () => {
    expect(
      toEarlierTitlesLabel({ earlier: [FILM!, FILM!, FILM!], ...NO_SHOWS }),
    ).toBe('3 earlier films');
  });

  it('should name the films and the shows together', () => {
    expect(
      toEarlierTitlesLabel({
        earlier: [FILM!],
        watchFirst: null,
        previouslyShows: [asRow(SHOW_ONE), asRow(SHOW_TWO)],
      }),
    ).toBe('1 film · 2 shows');
  });

  it('should name only the shows without earlier films', () => {
    expect(
      toEarlierTitlesLabel({
        earlier: [],
        watchFirst: null,
        previouslyShows: [asRow(SHOW_ONE), asRow(SHOW_TWO)],
      }),
    ).toBe('2 shows');
  });

  it('should use the singular for one show', () => {
    expect(
      toEarlierTitlesLabel({
        earlier: [FILM!, FILM!],
        watchFirst: null,
        previouslyShows: [asRow(SHOW_ONE)],
      }),
    ).toBe('2 films · 1 show');
  });

  it('should count the shows the viewer needs to watch first when the recaps are locked', () => {
    expect(
      toEarlierTitlesLabel({
        earlier: [FILM!],
        watchFirst: {
          verdict: 'required',
          note: 'Note.',
          movies: [FILM!],
          shows: [SHOW_ONE, SHOW_TWO],
        },
        previouslyShows: [],
      }),
    ).toBe('1 film · 2 shows');
  });

  it('should count a show listed in both places once', () => {
    expect(
      toEarlierTitlesLabel({
        earlier: [FILM!],
        watchFirst: {
          verdict: 'required',
          note: 'Note.',
          movies: [FILM!],
          shows: [SHOW_ONE],
        },
        previouslyShows: [asRow(SHOW_ONE), asRow(SHOW_TWO)],
      }),
    ).toBe('1 film · 2 shows');
  });
});
