import { SvelteMap } from 'svelte/reactivity';
import { afterNavigate, beforeNavigate, onNavigate } from '$app/navigation';
import { useAuth } from '$lib/features/auth/stores/useAuth';
import type { NavbarChrome } from '../models/NavbarChrome.ts';
import { forecastNavbarChrome } from './forecastNavbarChrome.ts';

/*
  How long the bar has to hold still before it counts as what a route asked
  for. A page leaving resets the bar a beat before the next one sets it, and
  that in-between state must never be learned.
*/
const SETTLE_MS = 300;

/*
  The forecast outlives the navigation by a beat: the next page sets the bar
  in an effect after it mounts, and letting go first would flash the old bar.
*/
const RELEASE_MS = 150;

/*
  The toggle's and the row's 180ms leave, plus a frame. The next page waits
  out whatever is left of it, so it never paints under a bar still leaving.
*/
const LEAVE_MS = 200;

const learned = new SvelteMap<string, NavbarChrome>();

function isLeaving(current: NavbarChrome, next: NavbarChrome): boolean {
  if (current.isMinimal) return false;
  return next.isMinimal || (current.hasToggle && !next.hasToggle);
}

function prefersReducedMotion(): boolean {
  return (
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  );
}

/**
 * The navbar only hears that a page has no toggle once that page has painted,
 * so the toggle used to leave late, over the new page. This forecasts what the
 * next route asks for on the click, so the bar leaves while that page loads,
 * and holds the page back for whatever is left of the leave.
 */
export function useNavbarForecast(chrome: () => NavbarChrome) {
  const { isAuthorized } = useAuth();
  let route = $state<string | null>(null);
  let forecast = $state<NavbarChrome | null>(null);
  let navigation = 0;
  let forecastHref: string | null = null;
  let leaveEndsAt = 0;
  let abandonHeld: (() => void) | null = null;

  const release = (id: number) =>
    setTimeout(() => {
      if (id === navigation) forecast = null;
    }, RELEASE_MS);

  afterNavigate(({ to }) => {
    route = to?.route.id ?? null;
    release(navigation);
  });

  $effect(() => {
    const current = chrome();
    const settled = route;
    if (!settled) return;

    const timer = setTimeout(() => learned.set(settled, current), SETTLE_MS);
    return () => clearTimeout(timer);
  });

  beforeNavigate(({ from, to, willUnload, complete }) => {
    if (willUnload) return;

    const id = ++navigation;
    const current = chrome();
    forecastHref = to?.url.href ?? null;
    forecast = forecastNavbarChrome({
      from: from?.route.id,
      to: to?.route.id,
      learned,
      isAuthorized: isAuthorized.value,
    });
    leaveEndsAt =
      forecast && isLeaving(current, forecast) && !prefersReducedMotion()
        ? performance.now() + LEAVE_MS
        : 0;

    complete.catch(() => release(id));
  });

  /*
    Holds the page back for whatever is left of the leave. SvelteKit commits
    a held navigation once this resolves, even if a newer one has started,
    and skips beforeNavigate for clicks made while one is in flight. So a
    newer navigation reaching this point abandons the held one for good (it
    never commits, as SvelteKit would have dropped it) and goes ahead as is.
  */
  onNavigate(({ to }) => {
    abandonHeld?.();
    abandonHeld = null;

    if (to?.url.href !== forecastHref) {
      forecast = null;
      return;
    }

    const wait = leaveEndsAt - performance.now();
    if (wait <= 0) return;

    return new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        abandonHeld = null;
        resolve();
      }, wait);
      abandonHeld = () => clearTimeout(timer);
    });
  });

  return {
    get forecast() {
      return forecast;
    },
  };
}
