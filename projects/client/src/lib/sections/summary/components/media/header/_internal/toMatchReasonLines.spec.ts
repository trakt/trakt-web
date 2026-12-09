import { describe, expect, it } from 'vitest';
import { toMatchReasonLines } from './toMatchReasonLines.ts';

const BASE = {
  score: null,
  reasons: null,
  taste: [],
  rating: null,
  votes: 0,
  locale: 'en',
};

const SATIRE = { slug: 'satire', name: 'satire', label: 'Satire' };
const DUNE = { ids: { trakt: 1, slug: 'dune-2021' }, title: 'Dune', stars: 8 };

describe('util: toMatchReasonLines', () => {
  it('should list every hype line, best first', () => {
    const lines = toMatchReasonLines({
      ...BASE,
      kind: 'hype',
      reasons: { series: { films: [DUNE], usual: 'above' }, lists: { top: 5 } },
      taste: [SATIRE],
    });

    expect(lines).toHaveLength(3);
    expect(lines.at(0)).toBe('You rated Dune 8/10.');
  });

  it('should list the taste then the rating for a released title', () => {
    const lines = toMatchReasonLines({
      ...BASE,
      kind: 'match',
      taste: [SATIRE],
      rating: 0.9,
      votes: 100000,
    });

    expect(lines).toHaveLength(2);
  });

  it('should be empty when there is nothing to say', () => {
    expect(toMatchReasonLines({ ...BASE, kind: 'match' })).toEqual([]);
  });
});
