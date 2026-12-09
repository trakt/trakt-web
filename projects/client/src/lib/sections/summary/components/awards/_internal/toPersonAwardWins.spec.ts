import { MovieOppenheimerAwardsMappedMock } from '$mocks/data/awards/mapped/MovieOppenheimerAwardsMappedMock.ts';
import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';
import { describe, expect, it } from 'vitest';
import { toAwardNominations } from './toAwardNominations.ts';
import { toPersonAwardWins } from './toPersonAwardWins.ts';

const [, director] = MovieOppenheimerAwardsMappedMock;

function asGlobe(entry: AwardEntry): AwardEntry {
  return {
    ...entry,
    key: `${entry.key}-globe`,
    category: 'Golden Globe Award for Best Director',
    ceremony: {
      ...entry.ceremony,
      key: 'golden-globes',
      slug: 'golden-globes',
      name: 'Golden Globes',
    },
  };
}

describe('util: toPersonAwardWins', () => {
  it('should key each winner by slug with the categories they won', () => {
    const wins = toPersonAwardWins(
      toAwardNominations(MovieOppenheimerAwardsMappedMock),
    );
    const nolan = wins.get('christopher-nolan');

    expect(nolan?.person.name).to.equal('Christopher Nolan');
    expect(nolan?.wins.map((win) => win.category)).to.include('Best Director');
  });

  it('should leave out people who were only nominated', () => {
    if (!director) throw new Error('missing mock entry');
    const wins = toPersonAwardWins(
      toAwardNominations([{ ...director, won: false }]),
    );

    expect(wins.size).to.equal(0);
  });

  it('should lead with the Oscar when a person also won a Globe', () => {
    if (!director) throw new Error('missing mock entry');
    const wins = toPersonAwardWins(
      toAwardNominations([asGlobe(director), director]),
    );

    expect(
      wins.get('christopher-nolan')?.wins.map((win) => win.ceremony),
    ).to.deep.equal(['oscars', 'golden-globes']);
  });
});
