import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';

type ToNextChapterProps = {
  ordered: ReadonlyArray<LoreV2Chapter>;
  key: string;
  isAvailable: (chapter: LoreV2Chapter) => boolean;
};

export function toNextChapter({
  ordered,
  key,
  isAvailable,
}: ToNextChapterProps) {
  const index = ordered.findIndex((chapter) => chapter.key === key);

  return index < 0 ? undefined : ordered.slice(index + 1).find(isAvailable);
}
