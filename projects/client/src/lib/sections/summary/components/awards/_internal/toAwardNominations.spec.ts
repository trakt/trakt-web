import { MovieOppenheimerAwardsMappedMock } from '$mocks/data/awards/mapped/MovieOppenheimerAwardsMappedMock.ts';
import { PersonStreepAwardsMappedMock } from '$mocks/data/awards/mapped/PersonStreepAwardsMappedMock.ts';
import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';
import { describe, expect, it } from 'vitest';
import { toAwardNominations } from './toAwardNominations.ts';

const [picture, director] = MovieOppenheimerAwardsMappedMock;

function credit({
  entry,
  id,
  name,
  category,
  won,
}: {
  entry: AwardEntry;
  id: number;
  name: string;
  category: string;
  won: boolean | null;
}): AwardEntry {
  return {
    ...entry,
    key: `${entry.key}-${id}`,
    category,
    won,
    person: {
      id,
      slug: `person-${id}`,
      name,
      headshot: {
        url: {
          medium: `https://media.trakt.tv/people/${id}/medium/headshot.webp`,
          thumb: `https://media.trakt.tv/people/${id}/thumb/headshot.webp`,
        },
      },
    },
  };
}

describe('util: toAwardNominations', () => {
  it('should fold the people credited on one nomination into one row', () => {
    if (!director) throw new Error('missing mock entry');
    const song = 'Best Original Song';
    const nominations = toAwardNominations([
      credit({
        entry: director,
        id: 1,
        name: 'Camille',
        category: song,
        won: true,
      }),
      credit({
        entry: director,
        id: 2,
        name: 'Clément Ducol',
        category: song,
        won: true,
      }),
      credit({
        entry: director,
        id: 3,
        name: 'Jacques Audiard',
        category: song,
        won: true,
      }),
    ]);

    expect(nominations).to.have.length(1);
    expect(nominations.at(0)?.won).to.equal(true);
    expect(
      nominations.at(0)?.people.map((person) => person.name),
    ).to.deep.equal(['Camille', 'Clément Ducol', 'Jacques Audiard']);
  });

  it('should keep two nominations in one category apart when one won', () => {
    if (!director) throw new Error('missing mock entry');
    const song = 'Best Original Song';
    const nominations = toAwardNominations([
      credit({
        entry: director,
        id: 1,
        name: 'Camille',
        category: song,
        won: true,
      }),
      credit({
        entry: director,
        id: 1,
        name: 'Camille',
        category: song,
        won: false,
      }),
    ]);

    expect(nominations.map((nomination) => nomination.won)).to.deep.equal([
      true,
      false,
    ]);
  });

  it('should keep a nomination without people', () => {
    if (!picture) throw new Error('missing mock entry');
    const [nomination] = toAwardNominations([picture]);

    expect(nomination?.category).to.equal('Best Picture');
    expect(nomination?.people).to.deep.equal([]);
  });

  it('should list a person once per nomination', () => {
    if (!director) throw new Error('missing mock entry');
    const [nomination] = toAwardNominations([director, director]);

    expect(nomination?.people).to.have.length(1);
  });

  it('should keep one row per work for a person', () => {
    expect(toAwardNominations(PersonStreepAwardsMappedMock)).to.have.length(
      PersonStreepAwardsMappedMock.length,
    );
  });
});
