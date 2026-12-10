import type { SelectOption } from '$lib/components/select/models/SelectOption.ts';
import type { UserSettings } from '$lib/features/auth/queries/currentUserSettingsQuery.ts';
import type { Component, Snippet } from 'svelte';
import type { FilterKey } from './Filter.ts';

type FilterValueMapper = {
  mapper?: (user: UserSettings) => string;
};

export type SplitSliderOption = Pick<SliderOption, 'range' | 'ticks'> & {
  label: () => string;
  icon: Component;
  step?: number;
};

export type AdditionalKey = {
  key: FilterKey;
  mapper?: (range: { min: number; max: number }) => string;
  split?: SplitSliderOption;
};

type MultiKeyFilter = {
  additionalKeys?: AdditionalKey[];
  split?: SplitSliderOption;
};

export type FilterOption = {
  label: () => string;
  value: string;
  icon?: Snippet<[SelectOption]>;
} & FilterValueMapper;

export type SliderOption = {
  type: 'slider';
  label?: () => string;
  range: { min: number; max: number };
  formatLabel: (value: { min: number; max: number }) => string;
  ticks?: {
    count: number;
    formatter: (value: number) => string;
  };
};

export type AdvancedSliderOption = SliderOption & MultiKeyFilter;

export type MultiSelectOption = {
  type: 'multi-select';
  label?: () => string;
  options?: ReadonlyArray<FilterOption>;
  hasExclusion?: boolean;
};

export type AdvancedOption = AdvancedSliderOption | MultiSelectOption;
