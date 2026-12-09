import type { Snippet } from 'svelte';

type TabView = {
  value: string;
  label: string;
  icon?: Snippet;
  // A muted figure after the label, e.g. how many episodes the tab lists.
  count?: number;
  // Optional when the view renders one shared `panel` instead.
  content?: Snippet;
  keepMounted?: boolean;
};

export type TabViewProps = {
  value: string;
  tabs: TabView[];
  // The view is controlled: a click only asks for the change through here,
  // and the tab switches once `value` follows.
  onChange: (value: string) => void;
  tabPosition?: 'top' | 'bottom';
  ariaLabel?: string;
  // One panel for every tab, given the active value. Lets the host animate
  // or keep state across tabs itself instead of one content per tab.
  panel?: Snippet<[string]>;
};
