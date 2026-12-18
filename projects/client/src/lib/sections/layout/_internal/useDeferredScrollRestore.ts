import { browser } from '$app/environment';
import { afterNavigate, beforeNavigate } from '$app/navigation';
import { time } from '$lib/utils/timing/time.ts';
import { onDestroy } from 'svelte';

const STORAGE_KEY = 'trakt-deferred-scroll';
const ANCHOR_SELECTOR = '[data-scroll-anchor][id]';
const RAIL_SELECTOR = '[data-scroll-rail][id]';
const GIVE_UP_AFTER = time.seconds(5);
const USER_INPUT = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

type ScrollSpot = Readonly<{
  top: number;
  anchor?: Readonly<{ id: string; offset: number }>;
  rails?: Readonly<Record<string, number>>;
}>;

type ScrollSpots = Readonly<Record<string, ScrollSpot>>;

function readSpots(): ScrollSpots {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function writeSpot(key: string, spot: ScrollSpot) {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...readSpots(), [key]: spot }),
    );
  } catch {
    return;
  }
}

const SVELTEKIT_HISTORY_INDEX = 'sveltekit:history';

function historyIndex(): number | null {
  const index = history.state?.[SVELTEKIT_HISTORY_INDEX];
  return typeof index === 'number' ? index : null;
}

const toKey = (url: URL) =>
  `${historyIndex() ?? ''}:${url.pathname}${url.search}`;

function currentRails(): Record<string, number> {
  return Object.fromEntries(
    Array.from(document.querySelectorAll(RAIL_SELECTOR))
      .filter((rail) => rail.scrollLeft !== 0)
      .map((rail) => [rail.id, rail.scrollLeft]),
  );
}

function currentSpot(): ScrollSpot {
  const anchor = Array.from(document.querySelectorAll(ANCHOR_SELECTOR))
    .filter((element) => element.getBoundingClientRect().top <= 0)
    .at(-1);
  const rails = currentRails();

  if (!anchor) return { top: window.scrollY, rails };

  return {
    top: window.scrollY,
    anchor: { id: anchor.id, offset: -anchor.getBoundingClientRect().top },
    rails,
  };
}

function targetTop(spot: ScrollSpot): number | null {
  if (!spot.anchor) return spot.top;

  const element = document.getElementById(spot.anchor.id);
  if (!element) return null;

  return (
    element.getBoundingClientRect().top + window.scrollY + spot.anchor.offset
  );
}

const SUBPIXEL_TOLERANCE = 1;

const canReach = (max: number, target: number) =>
  max + SUBPIXEL_TOLERANCE >= target;

const maxScrollTop = () =>
  document.documentElement.scrollHeight - window.innerHeight;

function restoreRail(id: string, left: number): boolean {
  const rail = document.getElementById(id);
  if (!rail || !canReach(rail.scrollWidth - rail.clientWidth, Math.abs(left))) {
    return false;
  }

  rail.scrollTo({ left, behavior: 'instant' });
  return true;
}

function scrollWhenReachable(spot: ScrollSpot): () => void {
  const controller = new AbortController();
  const pending = {
    page: spot.top > 0,
    rails: new Map(Object.entries(spot.rails ?? {})),
  };
  const observer = new ResizeObserver(() => tryScroll());
  const timeout = setTimeout(() => stop(), GIVE_UP_AFTER);

  function stop() {
    observer.disconnect();
    clearTimeout(timeout);
    controller.abort();
  }

  function tryPage() {
    const top = targetTop(spot);
    if (top === null || !canReach(maxScrollTop(), top)) return;

    window.scrollTo({ top, behavior: 'instant' });
    pending.page = false;
  }

  function tryScroll() {
    if (pending.page) tryPage();

    pending.rails.forEach((left, id) => {
      if (restoreRail(id, left)) pending.rails.delete(id);
    });

    if (!pending.page && pending.rails.size === 0) stop();
  }

  USER_INPUT.forEach((type) =>
    window.addEventListener(type, stop, {
      once: true,
      passive: true,
      signal: controller.signal,
    }),
  );
  observer.observe(document.body);
  tryScroll();

  return stop;
}

export function useDeferredScrollRestore() {
  if (!browser) return;

  const state = { stop: () => {} };

  beforeNavigate(({ from }) => {
    state.stop();
    if (from) writeSpot(toKey(from.url), currentSpot());
  });

  afterNavigate(({ type, to }) => {
    if (type !== 'popstate' || !to) return;

    const spot = readSpots()[toKey(to.url)];
    if (!spot) return;

    state.stop = scrollWhenReachable(spot);
  });

  onDestroy(() => state.stop());
}
