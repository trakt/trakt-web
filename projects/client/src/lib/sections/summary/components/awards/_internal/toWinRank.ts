import type { AwardCeremonyKey } from '$lib/requests/models/AwardCeremonyKey.ts';

const WIN_PRIORITY: ReadonlyArray<AwardCeremonyKey> = [
  'oscars',
  'cannes',
  'venice',
  'berlin',
  'golden-globes',
  'emmys',
  'emmys-creative-arts',
  'other',
];

/** Which win to lead with: lower ranks first, an Oscar before a Globe. */
export function toWinRank(ceremony: AwardCeremonyKey): number {
  return WIN_PRIORITY.indexOf(ceremony);
}
