import type { VipUpsellSource } from '$lib/features/upsell/models/VipUpsellSource.ts';
import type { Snippet } from 'svelte';

export type StatsDrawerContentProps = {
  /** The bento's tiles. */
  children: Snippet;
  hasLockedStats: boolean;
  isLoading: boolean;
  upsellSource: VipUpsellSource;
  links: Snippet;
};
