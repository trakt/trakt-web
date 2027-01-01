import type { LoreV2StoryCard } from '$lib/requests/models/LoreV2.ts';

export type LoreChapterPicture = NonNullable<LoreV2StoryCard['picture']> & {
  key: string;
};
