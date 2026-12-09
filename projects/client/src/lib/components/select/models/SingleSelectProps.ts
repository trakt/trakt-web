import type { Snippet } from 'svelte';
import type { SelectMenuAlign } from './SelectMenuAlign.ts';
import type { SelectOption } from './SelectOption.ts';
import type { SelectTriggerVariant } from './SelectTriggerVariant.ts';

type CustomTriggerProps = {
  trigger: Snippet<[{ props: Record<string, unknown>; open: boolean }]>;
  icon?: never;
};

type DefaultTriggerProps = {
  trigger?: never;
  icon?: Snippet;
};

export type SingleSelectProps = {
  options: ReadonlyArray<SelectOption>;
  value?: string | null;
  placeholder: string;
  disabled?: boolean;
  autoWidth?: boolean;
  variant?: SelectTriggerVariant;
  align?: SelectMenuAlign;
  onChange: (value: string) => void;
} & (CustomTriggerProps | DefaultTriggerProps);
