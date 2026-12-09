import type { MediaCredit } from '$lib/requests/models/MediaCredits.ts';
import type { PersonKnownForRow } from './models/PersonKnownForRow.ts';

function toRole(credit: MediaCredit): string {
  const role = credit.type === 'cast' ? credit.character : credit.job;

  return role.trim() ? role : credit.media.title;
}

/** A person's credits, the most voted-on titles first. */
export function toPersonKnownForRows(
  credits: ReadonlyArray<MediaCredit>,
): PersonKnownForRow[] {
  return credits
    .toSorted((a, b) => b.media.votes - a.media.votes)
    .map((credit) => ({
      key: credit.media.key,
      media: credit.media,
      role: toRole(credit),
    }));
}
