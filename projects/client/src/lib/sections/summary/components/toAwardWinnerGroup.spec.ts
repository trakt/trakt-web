import type { PersonAwardWin } from '$lib/sections/summary/components/awards/models/PersonAwardWin.ts';
import type { CreditGroup } from '$lib/sections/summary/models/CreditGroup.ts';
import { describe, expect, it } from 'vitest';
import { toAwardWinnerGroup } from './toAwardWinnerGroup.ts';

function toWin(slug: string, name: string): PersonAwardWin {
  return {
    person: {
      id: slug.length,
      slug,
      name,
      headshot: {
        url: {
          medium: `https://media.trakt.tv/people/${slug}/medium.webp`,
          thumb: `https://media.trakt.tv/people/${slug}/thumb.webp`,
        },
      },
    },
    wins: [
      {
        key: `${slug}-song`,
        ceremony: 'oscars',
        category: 'Best Original Song',
      },
    ],
  };
}

const CREW: CreditGroup = {
  id: 'crew',
  type: 'crew',
  label: 'Crew',
  pillLabel: 'Crew',
  members: [
    {
      key: 'jacques-audiard',
      name: 'Jacques Audiard',
      description: 'Director',
    },
  ],
};

const WINS = new Map([
  ['jacques-audiard', toWin('jacques-audiard', 'Jacques Audiard')],
  ['camille', toWin('camille', 'Camille')],
]);

describe('util: toAwardWinnerGroup', () => {
  it('should list only the winners the credits leave out', () => {
    const group = toAwardWinnerGroup({ groups: [CREW], awardWins: WINS });

    expect(group?.type).to.equal('crew');
    expect(group?.members.map((member) => member.name)).to.deep.equal([
      'Camille',
    ]);
  });

  it('should describe a winner by what they won', () => {
    const group = toAwardWinnerGroup({ groups: [CREW], awardWins: WINS });

    expect(group?.members.at(0)?.description).to.equal('Best Original Song');
  });

  it('should name each ceremony when the wins span several', () => {
    const camille = toWin('camille', 'Camille');
    const awardWins = new Map([
      [
        'camille',
        {
          ...camille,
          wins: [
            ...camille.wins,
            {
              key: 'camille-globe',
              ceremony: 'golden-globes' as const,
              category: 'Best Original Song',
            },
          ],
        },
      ],
    ]);
    const group = toAwardWinnerGroup({ groups: [CREW], awardWins });

    expect(group?.members.at(0)?.description).to.equal(
      'Best Original Song · Oscar, Best Original Song · Golden Globe',
    );
  });

  it('should add no section when every winner is credited', () => {
    const awardWins = new Map([
      ['jacques-audiard', toWin('jacques-audiard', 'Jacques Audiard')],
    ]);

    expect(toAwardWinnerGroup({ groups: [CREW], awardWins })).to.equal(null);
  });
});
