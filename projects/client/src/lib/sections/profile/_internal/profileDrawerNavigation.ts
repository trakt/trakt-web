import { goto } from '$app/navigation';
import { DRAWER_VIEW_PARAM } from '$lib/components/drawer/constants/index.ts';
import { drawerNavigation } from '$lib/components/drawer/drawerNavigation.ts';
import type { ProfileSection } from './ProfileSection.ts';

const commentIdParam = 'comment_id';
const faveParam = 'fave';

export enum ProfileDrawers {
  Activity = 'activity',
  ScreenTime = 'screen-time',
  Match = 'match',
  Leaderboard = 'leaderboard',
  AllTimeStats = 'all-time-stats',
  VipStreak = 'vip-streak',
  MonthStats = 'month-stats',
  NewFaves = 'new-faves',
  Social = 'social',
}

const profileDrawerParams = {
  [ProfileDrawers.Activity]: { [commentIdParam]: '' },
  [ProfileDrawers.NewFaves]: { [faveParam]: '' },
} satisfies Partial<Record<ProfileDrawers, Record<string, string>>>;

function mapToDrawer(value: string | Nil) {
  switch (value) {
    case ProfileDrawers.Activity:
      return ProfileDrawers.Activity;
    case ProfileDrawers.ScreenTime:
      return ProfileDrawers.ScreenTime;
    case ProfileDrawers.Match:
      return ProfileDrawers.Match;
    case ProfileDrawers.Leaderboard:
      return ProfileDrawers.Leaderboard;
    case ProfileDrawers.AllTimeStats:
      return ProfileDrawers.AllTimeStats;
    case ProfileDrawers.VipStreak:
      return ProfileDrawers.VipStreak;
    case ProfileDrawers.MonthStats:
      return ProfileDrawers.MonthStats;
    case ProfileDrawers.NewFaves:
      return ProfileDrawers.NewFaves;
    case ProfileDrawers.Social:
      return ProfileDrawers.Social;
    default:
      return null;
  }
}

export function profileDrawerNavigation(searchParams?: URLSearchParams) {
  const { buildDrawerLink, close } = drawerNavigation(profileDrawerParams);
  const drawer = mapToDrawer(searchParams?.get(DRAWER_VIEW_PARAM));
  const commentId = searchParams?.get(commentIdParam);
  const sourceCommentId = commentId != null ? Number(commentId) : undefined;
  const highlightedFave = searchParams?.get(faveParam) || undefined;

  return {
    drawer,
    sourceCommentId,
    highlightedFave,
    close,
    buildDrawerLink: (id?: number) =>
      buildDrawerLink(
        ProfileDrawers.Activity,
        id != null ? { [commentIdParam]: String(id) } : undefined,
      ),
    buildScreenTimeDrawerLink: () => buildDrawerLink(ProfileDrawers.ScreenTime),
    buildMatchDrawerLink: () => buildDrawerLink(ProfileDrawers.Match),
    buildLeaderboardDrawerLink: () =>
      buildDrawerLink(ProfileDrawers.Leaderboard),
    buildAllTimeStatsDrawerLink: () =>
      buildDrawerLink(ProfileDrawers.AllTimeStats),
    buildVipStreakDrawerLink: () => buildDrawerLink(ProfileDrawers.VipStreak),
    buildMonthStatsDrawerLink: () => buildDrawerLink(ProfileDrawers.MonthStats),
    buildNewFavesDrawerLink: (key?: string) =>
      buildDrawerLink(
        ProfileDrawers.NewFaves,
        key != null ? { [faveParam]: key } : undefined,
      ),
    buildSocialDrawerLink: () => buildDrawerLink(ProfileDrawers.Social),
    // Swaps the open section in place: same drawer, focus kept on the pager.
    openSection: (section: ProfileSection) =>
      // eslint-disable-next-line svelte/no-navigation-without-resolve
      goto(buildDrawerLink(section).href, {
        noScroll: true,
        replaceState: true,
        keepFocus: true,
      }),
  };
}
