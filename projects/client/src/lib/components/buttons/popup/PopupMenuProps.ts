import type { Snippet } from 'svelte';

export type PopupMenuProps = {
  items: Snippet;
  title: string;
  icon?: Snippet;
  /** Replaces the plain title: a header above the items, below the grab handle on phones. */
  heading?: Snippet;
  mode?: 'overlay' | 'standalone';
  size?: 'small' | 'normal';
} & Omit<ButtonProps, 'children'>;
