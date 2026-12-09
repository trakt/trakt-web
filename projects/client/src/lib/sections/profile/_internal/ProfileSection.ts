import type { ProfileDrawers } from './profileDrawerNavigation.ts';

/** A profile drawer that the header's stat strip opens and pages between. */
export type ProfileSection =
  | ProfileDrawers.MonthStats
  | ProfileDrawers.AllTimeStats
  | ProfileDrawers.NewFaves
  | ProfileDrawers.Leaderboard
  | ProfileDrawers.Social;
