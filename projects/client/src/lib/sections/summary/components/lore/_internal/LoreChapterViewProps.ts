import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';
import type { LoreV2Source } from '$lib/requests/models/LoreV2Source.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';

export type LoreChapterViewProps = {
  chapter: LoreV2Chapter;
  source: LoreV2Source | null;
  type: MediaType;
  onStory: () => void;
};
