import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';
import type { AwardNomination } from './models/AwardNomination.ts';

/*
  The API sends one entry per credited person, so a song with three writers
  arrives as three entries. A nomination is a ceremony's edition, category
  and nominated work. The API names no work below the title, so the outcome
  stands in for it: two people in one category with different outcomes
  cannot share a nomination (two songs, one of them won).
*/
function toNominationKey(entry: AwardEntry): string {
  return [
    entry.ceremony.slug,
    entry.year,
    entry.category,
    entry.media?.id ?? '',
    String(entry.won),
  ].join('|');
}

function toNomination(
  key: string,
  members: ReadonlyArray<AwardEntry>,
): AwardNomination | null {
  const first = members.at(0);
  if (!first) return null;

  const people = members
    .flatMap((entry) => (entry.person ? [entry.person] : []))
    .filter(
      (person, index, all) =>
        all.findIndex((other) => other.id === person.id) === index,
    );

  return {
    key,
    category: first.category,
    ceremony: first.ceremony,
    year: first.year,
    won: first.won,
    ...(first.media ? { media: first.media } : {}),
    people,
  };
}

export function toAwardNominations(
  entries: ReadonlyArray<AwardEntry>,
): AwardNomination[] {
  return [...Map.groupBy(entries, toNominationKey).entries()]
    .map(([key, members]) => toNomination(key, members))
    .filter((nomination) => nomination != null);
}
