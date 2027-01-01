import { describe, expect, it } from 'vitest';
import { hasLoreRecap } from './hasLoreRecap.ts';

const NONE = {
  watchFirst: null,
  setup: [],
  previously: [],
  previouslyShows: [],
  locked: null,
};
const DUNE = {
  id: 1,
  slug: 'dune-2021',
  title: 'Dune',
  year: 2021,
  poster: null,
};

describe('util: hasLoreRecap', () => {
  it('should be false without recaps', () => {
    expect(hasLoreRecap(NONE)).toBe(false);
    expect(hasLoreRecap({ ...NONE, locked: { lore: 6, previously: 0 } })).toBe(
      false,
    );
  });

  it('should count films, shows and recaps behind VIP', () => {
    const summary = 'Paul joins the Fremen.';

    expect(
      hasLoreRecap({ ...NONE, previously: [{ movie: DUNE, summary }] }),
    ).toBe(true);
    expect(
      hasLoreRecap({ ...NONE, previouslyShows: [{ show: DUNE, summary }] }),
    ).toBe(true);
    expect(hasLoreRecap({ ...NONE, locked: { lore: 0, previously: 2 } })).toBe(
      true,
    );
  });

  it('should count the setup only for titles that build on others', () => {
    const setup = ['Paul lives with the Fremen.'];
    const watchFirst = {
      verdict: 'required' as const,
      note: 'Start with Dune.',
      movies: [DUNE],
      shows: [],
    };

    expect(hasLoreRecap({ ...NONE, setup })).toBe(false);
    expect(hasLoreRecap({ ...NONE, setup, watchFirst })).toBe(true);
  });
});
