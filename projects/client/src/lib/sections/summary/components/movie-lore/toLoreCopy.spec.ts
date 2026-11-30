import { SummaryDrawers } from '$lib/sections/summary/SummaryDrawers.ts';
import { describe, expect, it } from 'vitest';
import { toLoreCopy } from './toLoreCopy.ts';

describe('util: toLoreCopy', () => {
  it('should open the movie drawer and upsell source for a movie', () => {
    const copy = toLoreCopy('movie');

    expect(copy.drawer).toBe(SummaryDrawers.MovieLore);
    expect(copy.upsellSource).toBe('movie-lore');
  });

  it('should open the show drawer and upsell source for a show', () => {
    const copy = toLoreCopy('show');

    expect(copy.drawer).toBe(SummaryDrawers.ShowLore);
    expect(copy.upsellSource).toBe('show-lore');
  });

  it('should word the spoiler reveal for the film or the show', () => {
    expect(toLoreCopy('movie').revealLabel({ title: 'Dune' })).toBe(
      'Show the recap of Dune, spoils this film',
    );
    expect(toLoreCopy('show').revealLabel({ title: 'Silo' })).toBe(
      'Show the recap of Silo, spoils this show',
    );
  });
});
