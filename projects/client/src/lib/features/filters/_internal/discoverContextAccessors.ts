import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { DiscoverContext } from './DiscoverContext.ts';

export const discoverContextAccessors = defineContext<DiscoverContext>();
