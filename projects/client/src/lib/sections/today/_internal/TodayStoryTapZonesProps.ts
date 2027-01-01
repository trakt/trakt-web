import type { StoryTapZonesProps } from '$lib/components/story/StoryTapZonesProps.ts';

export type TodayStoryTapZonesProps = { isFlipped: boolean } & Omit<
  StoryTapZonesProps,
  'zones'
>;
