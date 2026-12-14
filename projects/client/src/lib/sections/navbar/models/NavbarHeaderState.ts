import type { Snippet } from 'svelte';

export type NavbarHeaderState = {
  title: string;
  metaInfo?: string | Snippet;
  /** A line under the docked label, such as a progress scale; its height stays reserved while docked. */
  dockedMetaInfo?: Snippet;
  /** Controls that belong to the title, such as a sort switch; they sit right after it. */
  titleActions?: Snippet;
  actions?: Snippet;
  back?: {
    href: string;
    label: string;
  };
};
