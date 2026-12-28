import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';
import type { AwardNomination } from './models/AwardNomination.ts';

const ACTING_CATEGORY = /\bAct(?:or|ress)\b/u;

function toNominationKey(entry: AwardEntry): string {
  if (!entry.person || ACTING_CATEGORY.test(entry.category)) return entry.key;

  return [entry.ceremony.slug, entry.category, entry.year, entry.won].join('|');
}

export function toAwardNominations(
  entries: ReadonlyArray<AwardEntry>,
): AwardNomination[] {
  const nominations = entries.reduce((byKey, entry) => {
    const key = toNominationKey(entry);
    const shared = byKey.get(key);
    const people = [
      ...(shared?.people ?? []),
      ...(entry.person ? [entry.person] : []),
    ];

    return byKey.set(key, { ...(shared ?? entry), people });
  }, new Map<string, AwardNomination>());

  return [...nominations.values()];
}
