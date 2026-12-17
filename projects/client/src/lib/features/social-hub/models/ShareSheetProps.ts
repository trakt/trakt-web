import type { DrilldownSource } from '$lib/sections/lists/components/models/DrilldownSource.ts';
import type { ShareSheetImage } from './ShareSheetImage.ts';

export type ShareSheetProps = {
  title: string;
  url: string;
  image?: string;
  images?: ReadonlyArray<ShareSheetImage>;
  source: DrilldownSource;
};
