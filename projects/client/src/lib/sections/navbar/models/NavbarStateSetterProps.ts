import type { NavbarMode } from '$lib/sections/navbar/useNavbarState.ts';
import type { ListTarget } from '$lib/sections/smart-lists/models/ListTarget.ts';
import type { Snippet } from 'svelte';
import type { ContentToggleSurface } from '../_internal/ContentToggleSurface.ts';
import type { NavbarEntry } from './NavbarEntry.ts';
import type { NavbarHeaderState } from './NavbarHeaderState.ts';

export type NavbarStateSetterProps = {
  actions?: Snippet;
  contextualActions?: Snippet;
  contentToggle?: ContentToggleSurface | Nil;
  toastActions?: Snippet | Nil;
  mode?: NavbarMode;
  entry?: NavbarEntry | null;
  hasFilters?: boolean;
  showFilters?: boolean;
  smartListTarget?: ListTarget | Nil;
  headerActions?: Snippet;
  leadingActions?: Snippet;
  entryLeadingActions?: Snippet;
  header?: NavbarHeaderState;
  /** CSS length. Lines the header up with a page narrower than the default. */
  contentWidth?: string | null;
  sidebar?: {
    mode: 'default' | 'fixed';
  };
};
