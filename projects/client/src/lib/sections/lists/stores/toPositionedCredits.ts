import type { MediaCredits } from '$lib/requests/models/MediaCredits.ts';
import type { PositionedCredit } from './models/PositionedCredit.ts';

export function toPositionedCredits(
  credits: MediaCredits | Nil,
): PositionedCredit[] {
  return Array.from(credits?.entries() ?? []).flatMap(([position, entries]) =>
    entries.map((credit) => ({ position, credit })),
  );
}
