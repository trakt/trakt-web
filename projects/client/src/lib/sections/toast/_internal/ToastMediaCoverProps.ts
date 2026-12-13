import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';

export type ToastMediaCoverProps = {
  type: MediaType;
  media: MediaEntry;
  variant: 'cover' | 'poster';
};
