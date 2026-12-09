import type { Snippet } from 'svelte';

export type StripTab = {
  value: string;
  label: string;
  /* Rides after the label (the Social tab's live count). */
  badge?: Snippet;
  link: {
    href: string;
    noscroll?: boolean;
    replacestate?: boolean;
    label: string;
  };
};
