import type { SegmentedSelectOption } from '$lib/components/select/models/SegmentedSelectOption.ts';
import type { ContentCounts } from '$lib/sections/navbar/models/ContentCounts.ts';

export function withContentCounts<TValue extends string>(
  options: ReadonlyArray<SegmentedSelectOption<TValue>>,
  counts: ContentCounts | Nil,
): SegmentedSelectOption<TValue>[] {
  if (!counts) return [...options];

  const byValue: Partial<Record<string, number>> = counts;

  return options.map((option) => {
    const count = byValue[option.value];

    return count == null ? option : { ...option, count };
  });
}
