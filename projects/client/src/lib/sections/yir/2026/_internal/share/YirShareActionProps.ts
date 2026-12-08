import type { Snippet } from 'svelte';

export type YirShareActionProps = {
  label: string;
  icon: Snippet;
  variant?: 'primary' | 'secondary' | 'tonal';
} & (
  | { onclick: () => void; href?: never }
  | { href: string; onclick?: () => void }
);
