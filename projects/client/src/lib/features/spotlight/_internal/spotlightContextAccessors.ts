import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { SpotlightContext } from './SpotlightContext.ts';

export const spotlightContextAccessors = defineContext<SpotlightContext>();
