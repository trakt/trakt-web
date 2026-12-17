import type { Snippet } from 'svelte';

export type YirPosterRailProps = {
  items: ReadonlyArray<{
    key: string;
    href: string;
    posterUrl: string;
    title: string;
  }>;
  startRank: number;
  meta: Snippet<[number]>;
};
