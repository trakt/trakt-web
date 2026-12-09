import { setContext } from 'svelte';
import type { InlineTrackHost } from './InlineTrackHost.ts';

export const INLINE_TRACK_HOST_KEY = Symbol('inline-track-host');

export function createInlineTrackHost(host: InlineTrackHost) {
  setContext(INLINE_TRACK_HOST_KEY, host);
}
