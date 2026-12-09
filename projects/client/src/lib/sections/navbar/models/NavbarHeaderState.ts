import type { Snippet } from 'svelte';

export type NavbarHeaderState = {
  title: string;
  metaInfo?: string | Snippet;
  /** Controls that belong to the title, such as a sort switch; they sit right after it. */
  titleActions?: Snippet;
  actions?: Snippet;
  back?: {
    href: string;
    label: string;
  };
};
