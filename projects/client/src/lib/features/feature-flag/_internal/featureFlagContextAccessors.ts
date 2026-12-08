import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { FeatureFlagContext } from './FeatureFlagContext.ts';

export const featureFlagContextAccessors = defineContext<FeatureFlagContext>();
