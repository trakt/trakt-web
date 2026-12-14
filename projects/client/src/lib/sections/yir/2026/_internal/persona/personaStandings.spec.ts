import type { YirPersonaResult } from '$lib/requests/models/YirPersonaResult.ts';
import { describe, expect, it } from 'vitest';
import { personaStandings } from './personaStandings.ts';

const monthly: YirPersonaResult['monthly'] = [
  { month: 1, persona: 'day-one-devotee' },
  { month: 2, persona: 'opening-night' },
  { month: 3, persona: 'opening-night' },
  { month: 6, persona: 'critic' },
  { month: 9, persona: 'anime-voyager' },
];

describe('util: personaStandings', () => {
  it('should lead with the persona, then the runner-up and the next best', () => {
    const standings = personaStandings({
      result: {
        persona: 'opening-night',
        runnerUp: 'anime-voyager',
        scores: {
          'anime-voyager': 83,
          'opening-night': 81,
          critic: 80,
          cinephile: 71,
        },
        monthly,
      },
      limit: 3,
    });

    expect(standings).toEqual([
      { id: 'opening-night', standing: 'persona', monthsWon: 2 },
      { id: 'anime-voyager', standing: 'neck-and-neck', monthsWon: 1 },
      { id: 'critic', standing: 'neck-and-neck', monthsWon: 1 },
    ]);
  });

  it('should grade how far the others trail the persona', () => {
    const standings = personaStandings({
      result: {
        persona: 'critic',
        runnerUp: null,
        scores: { critic: 100, cinephile: 85, loyalist: 50 },
        monthly: [],
      },
      limit: 3,
    });

    expect(standings.map((entry) => entry.standing)).toEqual([
      'persona',
      'close-behind',
      'further-back',
    ]);
  });

  it('should skip personas without a score', () => {
    const standings = personaStandings({
      result: {
        persona: 'critic',
        runnerUp: null,
        scores: { critic: 80, wildcard: 0 },
        monthly: [],
      },
      limit: 3,
    });

    expect(standings.map((entry) => entry.id)).toEqual(['critic']);
  });
});
