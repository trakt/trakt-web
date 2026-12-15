import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';

export type MediaShareButtonProps = {
  title: string;
  style?: 'action' | 'dropdown-item';
  iconSize?: 'default' | 'small';
  media: MediaEntry;
};
