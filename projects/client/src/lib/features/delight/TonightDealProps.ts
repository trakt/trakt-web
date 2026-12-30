import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import type { Snippet } from 'svelte';

export type TonightDealProps = {
  type: DiscoverMode;
  fallback: Snippet;
};
