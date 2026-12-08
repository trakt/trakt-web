import type { Snippet } from 'svelte';

export type YirShareActionProps = {
  label: string;
  icon: Snippet;
  variant?: 'primary' | 'secondary';
  onclick: () => void;
};
