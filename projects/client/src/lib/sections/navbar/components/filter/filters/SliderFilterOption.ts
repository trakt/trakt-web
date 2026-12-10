import type { SliderOption } from '$lib/features/filters/models/FilterOptions.ts';

export type SliderFilterOption = Pick<
  SliderOption,
  'range' | 'ticks' | 'label'
> &
  Partial<Pick<SliderOption, 'formatLabel'>> & {
    step?: number;
  };
