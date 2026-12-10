import { isFullRange } from '$lib/components/slider/isFullRange.ts';
import type { SliderRange } from '$lib/components/slider/models/SliderRange.ts';
import * as m from '$lib/features/i18n/messages.ts';

type ToSliderValueTextProps = {
  value: SliderRange;
  range: SliderRange;
  formatter?: (value: number) => string;
};

export function toSliderValueText({
  value,
  range,
  formatter = String,
}: ToSliderValueTextProps): string {
  if (isFullRange({ value, range })) return m.option_text_all();

  return m.list_summary_range_between({
    min: formatter(value.min),
    max: formatter(value.max),
  });
}
