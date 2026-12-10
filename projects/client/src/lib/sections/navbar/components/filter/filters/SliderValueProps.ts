import type { SliderRange } from '$lib/components/slider/models/SliderRange.ts';

export type SliderValueProps = {
  value: SliderRange;
  range: SliderRange;
  formatter?: (value: number) => string;
  isHidden?: boolean;
};
