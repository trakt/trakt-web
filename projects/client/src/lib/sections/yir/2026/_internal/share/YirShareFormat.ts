import type { ShareType } from '$lib/features/share/models/ShareType.ts';

export type YirShareFormat = {
  key: 'story' | 'feed' | 'link';
  shape: 'story' | 'cover' | 'og';
  shareType: ShareType;
  label: string;
};
