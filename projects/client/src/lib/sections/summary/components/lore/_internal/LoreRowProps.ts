import type { Snippet } from 'svelte';

export type LoreRowProps = {
  title: string;
  teaser: string;
  note?: string;
  isLocked?: boolean;
  isFocused?: boolean;
  thumb?: Snippet;
  onclick: () => void;
};
