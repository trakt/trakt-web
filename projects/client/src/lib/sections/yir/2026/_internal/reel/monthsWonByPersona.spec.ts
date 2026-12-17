import { describe, expect, it } from 'vitest';
import { monthsWonByPersona } from './monthsWonByPersona.ts';

const monthly = [
  { month: 1, persona: 'critic' },
  { month: 2, persona: 'day-one-devotee' },
  { month: 3, persona: 'day-one-devotee' },
] as const;

describe('util: monthsWonByPersona', () => {
  it('should list the months each persona won, most first', () => {
    expect(monthsWonByPersona({ monthly: [...monthly], through: 2 })).toEqual([
      { persona: 'day-one-devotee', months: [2, 3], played: [2, 3] },
      { persona: 'critic', months: [1], played: [1] },
    ]);
  });

  it('should only list the months played so far', () => {
    expect(monthsWonByPersona({ monthly: [...monthly], through: 0 })).toEqual([
      { persona: 'day-one-devotee', months: [2, 3], played: [] },
      { persona: 'critic', months: [1], played: [1] },
    ]);
  });

  it('should keep first appearance order on a tie', () => {
    const order = monthsWonByPersona({
      monthly: [
        { month: 1, persona: 'day-one-devotee' },
        { month: 2, persona: 'critic' },
      ],
      through: 1,
    }).map(({ persona }) => persona);

    expect(order).toEqual(['day-one-devotee', 'critic']);
  });

  it('should be empty without months', () => {
    expect(monthsWonByPersona({ monthly: [], through: 0 })).toEqual([]);
  });
});
