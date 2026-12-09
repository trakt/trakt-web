// What `summaryDrawerNavigation` builds for a drawer link: enough to spread
// onto a `Link` so the drawer swaps in place without a history entry.
export type EpisodeDrawerLink = {
  href: string;
  noscroll?: boolean;
  replacestate?: boolean;
};
