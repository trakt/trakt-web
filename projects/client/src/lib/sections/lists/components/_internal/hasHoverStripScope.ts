import { getContext } from 'svelte';
import { HOVER_STRIP_SCOPE_KEY } from './createHoverStripScope.ts';

export function hasHoverStripScope(): boolean {
  return getContext<boolean | undefined>(HOVER_STRIP_SCOPE_KEY) ?? false;
}
