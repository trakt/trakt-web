import { multicast } from '$lib/utils/store/multicast.ts';
import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  map,
} from 'rxjs';
import type { Snippet } from 'svelte';
import { isShallowEqual } from '$lib/utils/object/isShallowEqual.ts';
import type { ListTarget } from '$lib/sections/smart-lists/models/ListTarget.ts';
import type { NavbarEntry } from './models/NavbarEntry.ts';
import type { NavbarHeaderState } from './models/NavbarHeaderState.ts';
import type { ContentToggleSurface } from './_internal/ContentToggleSurface.ts';
import type { ContentCounts } from './models/ContentCounts.ts';
import type { SeeAllHeaderVariant } from './models/SeeAllHeaderVariant.ts';

export type NavbarMode = 'full' | 'minimal' | 'hidden';

type NavbarState = {
  actions: Snippet | undefined;
  contextualActions: Snippet | undefined;
  contentToggle: ContentToggleSurface | Nil;
  contentCounts?: ContentCounts;
  pageHeader: SeeAllHeaderVariant | null;
  hasFilters: boolean;
  showFilters: boolean;
  smartListTarget: ListTarget | Nil;
  headerActions?: Snippet;
  leadingActions?: Snippet;
  entryLeadingActions?: Snippet;
  header?: NavbarHeaderState;
  sidebar: {
    mode: 'default' | 'fixed';
  };
};

type GlobalNavbarState = {
  toastActions: Snippet | Nil;
  mode: NavbarMode;
  entry: NavbarEntry | null;
};

const globalNavbarStateStore = new BehaviorSubject<GlobalNavbarState>({
  toastActions: null,
  mode: 'hidden',
  entry: null,
});

const initialNavbarState: NavbarState = {
  actions: undefined,
  contextualActions: undefined,
  contentToggle: undefined,
  contentCounts: undefined,
  pageHeader: null,
  hasFilters: false,
  showFilters: true,
  smartListTarget: undefined,
  headerActions: undefined,
  leadingActions: undefined,
  entryLeadingActions: undefined,
  header: undefined,
  sidebar: {
    mode: 'default',
  },
};

const navbarStateStore = new BehaviorSubject<NavbarState>(initialNavbarState);

export function useNavbarState() {
  return {
    state: combineLatest([navbarStateStore, globalNavbarStateStore]).pipe(
      map(([$navbarStateStore, $globalNavbarStateStore]) => ({
        ...$navbarStateStore,
        ...$globalNavbarStateStore,
      })),
      distinctUntilChanged(isShallowEqual),
      multicast(),
    ),
    set: (props: Partial<NavbarState>) => {
      const current = navbarStateStore.value;
      const definedProps = Object.fromEntries(
        Object.entries(props).filter(([_, v]) => v !== undefined),
      ) as Partial<NavbarState>;

      navbarStateStore.next({
        ...current,
        ...definedProps,
      });
    },
    globalSet: (props: Partial<GlobalNavbarState>) => {
      const current = globalNavbarStateStore.value;
      globalNavbarStateStore.next({
        ...current,
        ...props,
      });
    },
    reset: () => {
      navbarStateStore.next(initialNavbarState);
    },
  };
}
