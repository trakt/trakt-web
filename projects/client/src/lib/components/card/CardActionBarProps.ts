import type { Snippet } from 'svelte';

export type CardActionBarProps = {
  actions: Snippet;
  variant?: 'default' | 'standalone';
  leading?: Snippet;
  leadingPlacement?: 'beside-menu' | 'corner';
};
