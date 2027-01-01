import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';
import type { LoreV2Source } from '$lib/requests/models/LoreV2Source.ts';
import type { LoreChapterPicture } from './LoreChapterPicture.ts';

export type LoreStoryProps = {
  chapter: LoreV2Chapter;
  next: LoreV2Chapter | undefined;
  source: LoreV2Source | null;
  image: HttpsUrl;
  pictures: ReadonlyArray<LoreChapterPicture>;
  onComplete: () => void;
  onNextChapter: (key: string) => void;
  onAllChapters: () => void;
  onClose: () => void;
};
