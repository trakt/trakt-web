import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { SendableTitle } from './SendableTitle.ts';

export function toSendableTitle({
  type,
  id,
  slug,
  title,
  poster,
}: Pick<
  MediaEntry,
  'type' | 'id' | 'slug' | 'title' | 'poster'
>): SendableTitle {
  return {
    key: `${type}-${id}`,
    type,
    id,
    slug,
    title,
    poster: poster.url.medium,
  };
}
