import type { DrilldownSource } from '$lib/sections/lists/components/models/DrilldownSource.ts';

export type ShareSheetProps = {
  title: string;
  url: string;
  image?: string;
  source: DrilldownSource;
  friendIds?: ReadonlyArray<number>;
};
