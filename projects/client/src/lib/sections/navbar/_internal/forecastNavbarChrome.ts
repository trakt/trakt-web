import type { NavbarChrome } from '../models/NavbarChrome.ts';

type ForecastNavbarChromeParams = {
  from: string | Nil;
  to: string | Nil;
  learned: ReadonlyMap<string, NavbarChrome>;
  isAuthorized: boolean;
};

/*
  What each route asks of the desktop bar when signed in, read off the pages'
  navbar setters (2026-12-01). Every page starts on the full row without a
  toggle (TraktPage), so only the exceptions are listed.
*/
const TOGGLE_ROUTES: ReadonlySet<string> = new Set([
  '/home',
  '/discover',
  '/history',
  '/search',
  '/profile/me',
  '/profile/[slug]',
  '/profile/[slug]/favorites',
  '/profile/[slug]/history',
  '/profile/[slug]/progress',
  '/users/[user]/watchlist',
  '/users/[user]/progress',
  '/users/[user]/start-watching',
  '/users/[user]/library',
  '/users/[user]/lists',
  '/users/[user]/lists/[list]',
  '/users/[user]/lists/view/explore',
  '/users/[user]/lists/view/liked',
  '/users/[user]/lists/view/personal',
  '/users/[user]/lists/view/shared',
  '/lists/official/[list]',
  '/movies/[slug]/lists',
  '/shows/[slug]/lists',
]);

/*
  Routes that send the whole row away: summaries, history detail, VIP, the
  smart list editor, Today, the docked calendars, recaps, and the pages with
  no chrome at all. The calendars depend on the dock; what a route asked for
  last time corrects them.
*/
const MINIMAL_ROUTES: ReadonlySet<string> = new Set([
  '/movies/[slug]',
  '/shows/[slug]',
  '/shows/[slug]/seasons/[season]/episodes/[episode]',
  '/history/movies/[slug]',
  '/history/shows/[slug]',
  '/history/shows/[slug]/seasons/[season]/episodes/[episode]',
  '/today',
  '/vip',
  '/vip/cancel',
  '/vip/renew',
  '/lists/smart/create',
  '/lists/smart/edit/[list]',
  '/calendar',
  '/discover/releases',
  '/users/[user]/year/[year]',
  '/users/[user]/mir/[year]/[month]',
  '/',
  '/welcome',
  '/play/rated-higher',
]);

/**
 * The bar the next page will ask for, known on the click so the toggle can
 * leave before that page paints: what the route asked for last time, else the
 * route table above. `null` when staying on the route, or when signed out,
 * where pages differ (a summary keeps its row) and the bar waits for the page.
 */
export function forecastNavbarChrome({
  from,
  to,
  learned,
  isAuthorized,
}: ForecastNavbarChromeParams): NavbarChrome | null {
  if (!to || to === from || !isAuthorized) return null;

  const known = learned.get(to);
  if (known) return known;

  return {
    isMinimal: MINIMAL_ROUTES.has(to),
    hasToggle: TOGGLE_ROUTES.has(to),
  };
}
