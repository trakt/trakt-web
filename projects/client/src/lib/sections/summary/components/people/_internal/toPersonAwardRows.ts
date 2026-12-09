import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';
import { toAwardCategoryName } from '../../awards/_internal/toAwardCategoryName.ts';
import type { PersonAwardRow } from './models/PersonAwardRow.ts';

/** A person's awards as strip rows: wins lead, then the most recent. */
export function toPersonAwardRows(
  awards: ReadonlyArray<AwardEntry>,
): PersonAwardRow[] {
  return awards
    .toSorted(
      (a, b) =>
        Number(b.won === true) - Number(a.won === true) || b.year - a.year,
    )
    .map((award) => ({
      key: award.key,
      ceremony: award.ceremony.name,
      category: toAwardCategoryName(award.category),
      title: award.media?.title ?? null,
      isWin: award.won === true,
    }));
}
