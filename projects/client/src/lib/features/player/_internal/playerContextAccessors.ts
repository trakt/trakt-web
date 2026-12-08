import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { PlayerContextType } from './createYoutubePlayerContext.ts';

export const playerContextAccessors = defineContext<PlayerContextType>();
