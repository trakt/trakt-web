import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';

export type ContentCounts = Partial<Record<DiscoverMode, number>>;
