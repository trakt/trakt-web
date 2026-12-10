import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode';
import type { SeasonalThemeId } from '$lib/features/theme/models/SeasonalThemeId';
import type { Snippet } from 'svelte';
import type { DrillListProps } from '../drilldown/DrillListProps';

export type DiscoverListProps = {
  title: string;
  drilldownLabel: string;
  type: DiscoverMode;
  search?: Record<string, string>;
  theme?: SeasonalThemeId;
  actions?: Snippet;
  scope?: string;
} & Partial<DrillListProps<DiscoverMode>>;
