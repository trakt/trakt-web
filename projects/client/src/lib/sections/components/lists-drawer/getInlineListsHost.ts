import { getContext } from 'svelte';
import { INLINE_LISTS_HOST_KEY } from './createInlineListsHost.ts';
import type { InlineListsHost } from './InlineListsHost.ts';

export function getInlineListsHost(): InlineListsHost | undefined {
  return getContext<InlineListsHost | undefined>(INLINE_LISTS_HOST_KEY);
}
