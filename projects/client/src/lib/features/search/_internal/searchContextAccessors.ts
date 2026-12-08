import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { SearchContext } from './SearchContext.ts';

export const searchContextAccessors = defineContext<SearchContext>();
