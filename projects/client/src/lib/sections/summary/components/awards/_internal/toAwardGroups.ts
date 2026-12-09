import type { AwardCeremonyKey } from '$lib/requests/models/AwardCeremonyKey.ts';
import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';
import type { AwardGroup } from './models/AwardGroup.ts';
import type { AwardNomination } from './models/AwardNomination.ts';
import { toAwardCategoryName } from './toAwardCategoryName.ts';
import { toAwardNominations } from './toAwardNominations.ts';
import { toAwardSeasonPhase } from './toAwardSeasonPhase.ts';
import { toLatestHeldAt } from './toLatestHeldAt.ts';

type ToAwardGroupsProps = {
  entries: ReadonlyArray<AwardEntry>;
  today: Date;
};

const CEREMONY_ORDER: ReadonlyArray<AwardCeremonyKey> = [
  'oscars',
  'golden-globes',
  'emmys',
  'emmys-creative-arts',
  'cannes',
  'venice',
  'berlin',
  'other',
];

const FESTIVALS: ReadonlySet<AwardCeremonyKey> = new Set([
  'cannes',
  'venice',
  'berlin',
]);

/*
  Wins first, then the rest by category. The catalog lists categories
  alphabetically rather than in a ceremony's running order, so A to Z is the
  only order the data supports.
*/
function byWinThenCategory(a: AwardNomination, b: AwardNomination) {
  const byWin = Number(b.won === true) - Number(a.won === true);
  if (byWin !== 0) return byWin;

  return toAwardCategoryName(a.category).localeCompare(
    toAwardCategoryName(b.category),
  );
}

function toGroup({
  id,
  key,
  entries,
  today,
}: ToAwardGroupsProps & { id: string; key: AwardCeremonyKey }): AwardGroup {
  const nominationList =
    toAwardNominations(entries).toSorted(byWinThenCategory);

  return {
    id,
    key,
    name: entries.at(0)?.ceremony.name ?? '',
    isFestival: FESTIVALS.has(key),
    entries,
    nominationList,
    wins: nominationList.filter((nomination) => nomination.won === true).length,
    nominations: nominationList.length,
    years: [...new Set(entries.map((entry) => entry.year))].sort(
      (a, b) => b - a,
    ),
    heldAt: toLatestHeldAt(entries),
    phase: toAwardSeasonPhase({ entries, today }),
  };
}

export function toAwardGroups({
  entries,
  today,
}: ToAwardGroupsProps): AwardGroup[] {
  return CEREMONY_ORDER.flatMap((key) => {
    const ceremonyEntries = entries.filter(
      (entry) => entry.ceremony.key === key,
    );
    const ids =
      key === 'other'
        ? [...new Set(ceremonyEntries.map((entry) => entry.ceremony.slug))]
        : [key];

    return ids.map((id) =>
      toGroup({
        id,
        key,
        entries: ceremonyEntries.filter(
          (entry) => key !== 'other' || entry.ceremony.slug === id,
        ),
        today,
      }),
    );
  }).filter((group) => group.nominations > 0);
}
