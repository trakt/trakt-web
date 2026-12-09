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
import type { NavbarDockState } from './models/NavbarDockState.ts';
import type { NavbarEntry } from './models/NavbarEntry.ts';
import type { NavbarHeaderState } from './models/NavbarHeaderState.ts';
import type { ContentToggleSurface } from './_internal/ContentToggleSurface.ts';

export type NavbarMode = 'full' | 'minimal' | 'hidden';

type NavbarState = {
  actions: Snippet | undefined;
  contextualActions: Snippet | undefined;
  contentToggle: ContentToggleSurface | Nil;
  hasFilters: boolean;
  showFilters: boolean;
  smartListTarget: ListTarget | Nil;
  headerActions?: Snippet;
  leadingActions?: Snippet;
  entryLeadingActions?: Snippet;
  header?: NavbarHeaderState;
  dock: NavbarDockState | null;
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
  hasFilters: false,
  showFilters: true,
  smartListTarget: undefined,
  headerActions: undefined,
  leadingActions: undefined,
  entryLeadingActions: undefined,
  header: undefined,
  dock: null,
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
