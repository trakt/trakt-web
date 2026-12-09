import { getContext } from 'svelte';
import { INLINE_TRACK_HOST_KEY } from './createInlineTrackHost.ts';
import type { InlineTrackHost } from './InlineTrackHost.ts';

export function getInlineTrackHost(): InlineTrackHost | undefined {
  return getContext<InlineTrackHost | undefined>(INLINE_TRACK_HOST_KEY);
}
