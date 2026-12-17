import type { YirDetail } from '$lib/requests/models/YirDetail.ts';
import type { Snippet } from 'svelte';
import type { YirShareOwner } from './share/YirShareOwner.ts';

export type Yir2026VipProps = {
  detail: YirDetail | null;
  isDetailLoading: boolean;
  slug: string;
  year: number;
  name: string;
  isMe: boolean;
  shareOwner?: YirShareOwner;
  fallback: Snippet;
  onview: () => void;
  slurm?: string;
};
