import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';

/**
 * The year of the work an award honours, so a nomination sits on the same
 * year as the title it came from (Oppenheimer, 2023) rather than on its
 * ceremony (2024).
 */
export function toAwardWorkYear(entry: AwardEntry): number {
  return entry.media?.year ?? entry.year;
}
