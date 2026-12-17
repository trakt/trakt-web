import type { Snippet } from 'svelte';

export type YirPosterRailProps = {
  id: string;
  items: ReadonlyArray<{
    key: string;
    href: string;
    posterUrl: string;
    title: string;
  }>;
  startRank: number;
  meta: Snippet<[number]>;
};
