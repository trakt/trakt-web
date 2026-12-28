import type { Snippet } from 'svelte';

export type WatchWithMessageProps = {
  title: string;
  description: string;
  mark?: Snippet;
  action?: Snippet;
};
