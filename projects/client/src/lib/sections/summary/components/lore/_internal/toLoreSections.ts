import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';
import { isLoreOpen } from './isLoreOpen.ts';
import type { LoreWatch } from './LoreWatch.ts';

type ToLoreSectionsProps = {
  chapters: ReadonlyArray<LoreV2Chapter>;
  watch: LoreWatch;
  isCompareHidden: boolean;
};

export function toLoreSections({
  chapters,
  watch,
  isCompareHidden,
}: ToLoreSectionsProps) {
  const shown = chapters.filter(
    ({ form }) => !(isCompareHidden && form === 'compare'),
  );

  const before = shown.filter(({ reveals }) => reveals === 'nothing');
  const after = [
    ...shown.filter(({ reveals }) => reveals === 'story'),
    ...shown.filter(({ reveals }) => reveals === 'beyond'),
  ];
  const ordered = watch.hasWatched
    ? [...after, ...before]
    : [...before, ...after];

  return {
    before,
    after,
    ordered,
    open: ordered.filter((chapter) => isLoreOpen(chapter, watch)),
  };
}
