import type { Snippet } from 'svelte';
import type { StatIconKey } from '../StatIconKey.ts';

export type StatsDrawerFigureProps = {
  label: string;
  /** `null` when the stat is VIP only and the viewer cannot see it. */
  value: number | null;
  isLoading: boolean;
  size?: 'normal' | 'large';
  icon?: StatIconKey;
  /** Takes the icon's place: a mini chart that says more than a glyph. */
  glyph?: Snippet;
  /** A short line of context under the caption, e.g. "across 7 shows". */
  note?: string;
};
