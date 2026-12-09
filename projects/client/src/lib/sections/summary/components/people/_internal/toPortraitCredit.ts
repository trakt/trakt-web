import type { MediaCredits } from '$lib/requests/models/MediaCredits.ts';

type PortraitCredit = {
  character: string | null;
  title: string | null;
};

type ToPortraitCreditProps = {
  credits: MediaCredits | Nil;
  mediaId: number;
};

export function toPortraitCredit({
  credits,
  mediaId,
}: ToPortraitCreditProps): PortraitCredit {
  const credit = Array.from(credits?.values() ?? [])
    .flat()
    .find((entry) => entry.type === 'cast' && entry.media.id === mediaId);

  if (credit?.type !== 'cast') {
    return { character: null, title: null };
  }

  return {
    character: credit.character.trim() || null,
    title: credit.media.title.trim() || null,
  };
}
