import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { Snippet } from 'svelte';

export const popupMenuHeadingContextAccessors = defineContext<Snippet>();
