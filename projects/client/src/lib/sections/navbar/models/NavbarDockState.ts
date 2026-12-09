import type { Snippet } from 'svelte';

/**
 * A page header folded into the navbar once it scrolls away: `leading` sits
 * before the content toggle, `trailing` beside the filter button.
 */
export type NavbarDockState = {
  leading: Snippet;
  trailing: Snippet;
};
