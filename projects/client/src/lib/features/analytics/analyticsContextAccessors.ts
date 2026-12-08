import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { AnalyticsEngine } from './_internal/AnalyticsEngine.ts';

export const analyticsContextAccessors = defineContext<AnalyticsEngine>();
