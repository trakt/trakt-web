import { clamp } from '$lib/utils/number/clamp.ts';

const LANDED_PX = 1;

type ChapterFillsProps = Readonly<{
  ends: ReadonlyArray<number>;
  position: number;
}>;

export function chapterFills({
  ends,
  position,
}: ChapterFillsProps): ReadonlyArray<number> {
  return ends.map((end, index) => {
    if (position >= end - LANDED_PX) return 1;

    const from = index === 0 ? 0 : (ends.at(index - 1) ?? 0);
    if (end <= from) return 0;

    return clamp({ value: (position - from) / (end - from), min: 0, max: 1 });
  });
}
