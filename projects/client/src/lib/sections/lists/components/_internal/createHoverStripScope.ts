import { setContext } from 'svelte';

export const HOVER_STRIP_SCOPE_KEY = Symbol('hover-strip-scope');

export function createHoverStripScope() {
  setContext(HOVER_STRIP_SCOPE_KEY, true);
}
