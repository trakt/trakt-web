import { WellKnownMediaQuery } from '$lib/stores/css/useMedia.ts';

/**
 * One-off check for event handlers and DOM code. Markup and `$derived` read
 * `useMedia(WellKnownMediaQuery.reducedMotion)` instead, which stays current.
 */
export function prefersReducedMotion(): boolean {
  return (
    globalThis.matchMedia?.(WellKnownMediaQuery.reducedMotion).matches ?? false
  );
}
