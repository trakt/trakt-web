import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';
import { MovieOppenheimerAwardsMappedMock } from '$mocks/data/awards/mapped/MovieOppenheimerAwardsMappedMock.ts';
import { PersonStreepAwardsMappedMock } from '$mocks/data/awards/mapped/PersonStreepAwardsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toAwardNominations } from './toAwardNominations.ts';

const base = MovieOppenheimerAwardsMappedMock.find((entry) => entry.person);

function entryFor({
  category,
  name,
  won = false,
}: {
  category: string;
  name: string;
  won?: boolean | null;
}): AwardEntry {
  if (!base?.person) throw new Error('missing mock');

  return {
    ...base,
    key: `${category}-${name}`,
    category: `Academy Award for ${category}`,
    won,
    person: { ...base.person, slug: name, name },
  };
}

function summarize(entries: ReadonlyArray<AwardEntry>) {
  return toAwardNominations(entries).map(({ won, people }) => ({
    won,
    people: people.map(({ name }) => name),
  }));
}

describe('util: toAwardNominations', () => {
  it('should count a shared award once and keep every name', () => {
    const category = 'Best Original Song';

    expect(
      summarize([
        entryFor({ category, name: 'Camille', won: true }),
        entryFor({ category, name: 'Clément Ducol', won: true }),
        entryFor({ category, name: 'Jacques Audiard', won: true }),
      ]),
    ).to.deep.equal([
      { won: true, people: ['Camille', 'Clément Ducol', 'Jacques Audiard'] },
    ]);
  });

  it('should keep acting nominations in one category apart', () => {
    const category = 'Best Supporting Actress';

    expect(
      summarize([
        entryFor({ category, name: 'First' }),
        entryFor({ category, name: 'Second' }),
      ]),
    ).to.have.length(2);
  });

  it('should keep a winner apart from a nominee in the same category', () => {
    const category = 'Best Original Song';

    expect(
      summarize([
        entryFor({ category, name: 'Winner', won: true }),
        entryFor({ category, name: 'Nominee' }),
      ]),
    ).to.deep.equal([
      { won: true, people: ['Winner'] },
      { won: false, people: ['Nominee'] },
    ]);
  });

  it('should share an award that is still waiting for its ceremony', () => {
    const category = 'Best Sound';

    expect(
      summarize([
        entryFor({ category, name: 'First', won: null }),
        entryFor({ category, name: 'Second', won: null }),
      ]),
    ).to.deep.equal([{ won: null, people: ['First', 'Second'] }]);
  });

  it('should leave the awards of a person alone', () => {
    expect(toAwardNominations(PersonStreepAwardsMappedMock)).to.have.length(
      PersonStreepAwardsMappedMock.length,
    );
  });
});
