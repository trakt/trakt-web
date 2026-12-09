import type { PersonAwardWin } from '../models/PersonAwardWin.ts';
import type { AwardNomination } from './models/AwardNomination.ts';
import { toAwardCategoryName } from './toAwardCategoryName.ts';
import { toWinRank } from './toWinRank.ts';

type Credit = {
  person: PersonAwardWin['person'];
  win: PersonAwardWin['wins'][number];
};

function toCredits(nomination: AwardNomination): Credit[] {
  if (nomination.won !== true) return [];

  return nomination.people.map((person) => ({
    person,
    win: {
      key: nomination.key,
      ceremony: nomination.ceremony.key,
      category: toAwardCategoryName(nomination.category),
    },
  }));
}

/** The people a title's wins credit, keyed by person slug. */
export function toPersonAwardWins(
  nominations: ReadonlyArray<AwardNomination>,
): ReadonlyMap<string, PersonAwardWin> {
  const credits = Map.groupBy(
    nominations.flatMap(toCredits),
    (credit) => credit.person.slug,
  );

  return new Map(
    [...credits.entries()].flatMap(([slug, personCredits]) => {
      const person = personCredits.at(0)?.person;
      if (!person) return [];

      const wins = personCredits
        .map((credit) => credit.win)
        .toSorted((a, b) => toWinRank(a.ceremony) - toWinRank(b.ceremony));

      return [[slug, { person, wins }] as const];
    }),
  );
}
