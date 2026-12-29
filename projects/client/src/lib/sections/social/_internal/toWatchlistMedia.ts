import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { ShareTarget } from '$lib/requests/models/ShareTarget.ts';

type WatchlistMedia = { type: MediaType; media: { id: number } };

export function toWatchlistMedia(target: ShareTarget): WatchlistMedia | null {
  switch (target.type) {
    case 'movie':
    case 'show':
      return { type: target.type, media: { id: target.id } };
    case 'season':
    case 'episode':
      return { type: 'show', media: { id: target.show.id } };
    case 'person':
    case 'list':
      return null;
  }
}
