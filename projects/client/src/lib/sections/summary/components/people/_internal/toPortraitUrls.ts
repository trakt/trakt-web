import { toMediaImageUrl } from '$lib/utils/url/toMediaImageUrl.ts';
import type { PortraitContext } from './PortraitContext.ts';

type PortraitImageId =
  | `${'show' | 'movie'}-${number}-${number}`
  | `show-${number}-s${number}-${number}`;

type ToPortraitUrlsProps = {
  context: PortraitContext;
  personId: number;
  token: string;
};

function toUrl({ id, token }: { id: PortraitImageId; token: string }) {
  return `${toMediaImageUrl({ type: 'portraits', id, slot: 'portrait', size: 'medium' })}?verify=${token}`;
}

/** The season's portrait first, then the show's: a season may have none. */
export function toPortraitUrls({
  context,
  personId,
  token,
}: ToPortraitUrlsProps): string[] {
  const { media, id, season } = context;
  const showLevel = toUrl({
    id: `${media}-${id}-${personId}`,
    token,
  });

  if (season == null) return [showLevel];

  return [toUrl({ id: `show-${id}-s${season}-${personId}`, token }), showLevel];
}
