import { setContext } from 'svelte';
import type { InlineListsHost } from './InlineListsHost.ts';

export const INLINE_LISTS_HOST_KEY = Symbol('inline-lists-host');

export function createInlineListsHost(host: InlineListsHost) {
  setContext(INLINE_LISTS_HOST_KEY, host);
}
