/*
  Milliseconds rather than the `--transition-*` tokens, because a Svelte
  transition is computed in JS and cannot read a custom property. This one
  OUTLASTS the navbar actions row's slide away (`--transition-increment` x
  1.2, 180ms): a hold that merely matches it releases the content a frame or
  two early, with the row still half on screen. Overshooting costs nothing,
  since by then the row is transparent.
*/
const DEFAULT_DURATION = 220;

function prefersReducedMotion(): boolean {
  return (
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  );
}

type HoldForExitProps = {
  duration?: number;
};

/**
 * Paints nothing. Its whole job is to keep a subtree in the DOM for as long as
 * something ELSE takes to animate it away.
 *
 * The navbar's actions row is the case it exists for. A route change clears
 * the page's toggle and actions in the same breath as it collapses the row, so
 * the row was sliding out empty - the content had already been unmounted, and
 * an exit with nothing in it is just a disappearance. Wrapping that content in
 * an `{#if}` with this on it makes Svelte hold the block, frozen, until the
 * slide is over.
 *
 * Deliberately not a `fade` or a `fly`: the container is already moving, and a
 * second animation on the contents would double the travel. The only thing
 * missing was time.
 *
 * Checked here rather than in CSS because a Svelte transition runs in JS,
 * where a media query cannot reach it. Under reduced motion the row does not
 * travel at all, so there is nothing to wait for.
 */
export function holdForExit(
  _node: Element,
  { duration = DEFAULT_DURATION }: HoldForExitProps = {},
) {
  return {
    duration: prefersReducedMotion() ? 0 : duration,
    css: () => '',
  };
}
