import type Drawer from '$lib/components/drawer/Drawer.svelte';
import type { StageSheetHero } from '$lib/components/drawer/_internal/StageSheetProps.ts';
import type { ComponentProps, Snippet } from 'svelte';

export type StageDrawerProps = ComponentProps<typeof Drawer> & {
  hero?: StageSheetHero;
  heading?: string;
  fadeIn?: boolean;
  pinned?: Snippet;
  chip?: Snippet;
  controls?: Snippet;
  scrollResetKey?: string | number;
  stageVariant?: 'default' | 'vip';
};
