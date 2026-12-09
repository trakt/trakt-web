import { afterNavigate } from '$app/navigation';
import { page } from '$app/state';
import { createUnderlay } from '$lib/features/portal/_internal/createUnderlay.ts';
import { onMount } from 'svelte';

type DrawerPortalProps = {
  hasAutoClose: boolean;
  onClose: () => void;
  elevated?: boolean;
};

const SCRIM_FADE_MS = 200;

type PaintScrimProps = {
  underlay: HTMLElement;
  elevated?: boolean;
  isShown: boolean;
};

// The underlay doubles as the scrim: a drawer over the page dims it, a drawer
// stacked over another dims the one beneath a little less. Dim only, never
// blur: a full-viewport backdrop filter is costly to composite while the
// drawer slides in over a busy page.
function paintScrim({ underlay, elevated, isShown }: PaintScrimProps) {
  const color = elevated
    ? 'var(--color-overlay-dim)'
    : 'var(--color-overlay-scrim)';

  underlay.style.backgroundColor = isShown ? color : 'transparent';
  underlay.style.pointerEvents = isShown ? 'auto' : 'none';
}

export function useDrawerPortal({
  hasAutoClose,
  onClose,
  elevated,
}: DrawerPortalProps) {
  const portal = (element: HTMLElement) => {
    // The route the drawer was opened on. When a cached page mounts the drawer
    // synchronously during the arriving navigation, afterNavigate would fire
    // for that same navigation and close it immediately. Only auto-close when
    // navigating AWAY from this route, not when arriving at it.
    const ownRouteId = page.route.id;

    onMount(() => {
      if (!hasAutoClose) {
        return;
      }

      const newUnderlay = createUnderlay({ elevated });
      newUnderlay.style.transition =
        'background-color calc(var(--transition-increment) * 1.33) ease-out';
      paintScrim({ underlay: newUnderlay, elevated, isShown: false });

      document.body.appendChild(newUnderlay);
      document.body.appendChild(element);

      const frame = requestAnimationFrame(() =>
        paintScrim({ underlay: newUnderlay, elevated, isShown: true }),
      );

      newUnderlay.addEventListener('click', onClose);

      return () => {
        cancelAnimationFrame(frame);
        newUnderlay.removeEventListener('click', onClose);
        paintScrim({ underlay: newUnderlay, elevated, isShown: false });
        setTimeout(() => newUnderlay.remove(), SCRIM_FADE_MS);
        element.remove();
      };
    });

    // Close once. A drawer can outlive its route while its exit transition
    // plays, and onClose usually navigates itself: every one of those
    // navigations also leaves the route, so closing again on each would loop
    // forever and starve the very transition that ends it.
    let hasClosed = false;
    afterNavigate((navigation) => {
      const leftOwnRoute = navigation.to?.route.id !== ownRouteId;
      if (!hasAutoClose || !leftOwnRoute || hasClosed) {
        return;
      }

      hasClosed = true;
      onClose();
    });
  };

  return { portal };
}
