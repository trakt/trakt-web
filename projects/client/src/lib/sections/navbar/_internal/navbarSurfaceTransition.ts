import { circIn, quintOut } from 'svelte/easing';
import type { TransitionConfig } from 'svelte/transition';

const ARRIVE_MS = 240;
const LEAVE_MS = 180;

type NavbarSurfaceTransitionProps = {
  isLeaving?: boolean;
};

/*
  The navbar's centre surface (the content toggle, or the mixtape deck) comes
  and goes with the page. It travels the way the actions row does when a page
  hides the whole row: up past the top edge, accelerating as it leaves and
  settling as it arrives, on the row's own two curves. The distance is the
  surface's bottom edge, so it always clears the frame.

  While the row itself is still sliding (it brought the surface back with
  it), the surface rides along instead of fading in a second time.
*/
export function navbarSurfaceTransition(
  node: Element,
  { isLeaving = false }: NavbarSurfaceTransitionProps = {},
): TransitionConfig {
  const isReducedMotion = globalThis.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const distance = Math.max(node.getBoundingClientRect().bottom, 0);
  const row = node.closest('.trakt-navbar-actions');
  const isRidingRow = row != null && getComputedStyle(row).transform !== 'none';

  return {
    duration:
      isReducedMotion || isRidingRow ? 0 : isLeaving ? LEAVE_MS : ARRIVE_MS,
    easing: isLeaving ? circIn : quintOut,
    css: (t, u) => `opacity: ${t}; transform: translateY(${-u * distance}px);`,
  };
}
