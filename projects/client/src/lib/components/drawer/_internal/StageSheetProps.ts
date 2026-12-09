import type { Snippet } from 'svelte';

export type StageSheetHero = {
  src: HttpsUrl;
  alt: string;
};

export type StageSheetProps = {
  children: Snippet;
  onClose: () => void;
  onDismiss?: () => void;
  title?: string;
  count?: number;
  badge?: Snippet;
  actions?: Snippet;
  footer?: Snippet;
  metaInfo?: string | Snippet;
  onOpened?: () => void;
  variant?: 'default' | 'vip';
  hero?: StageSheetHero;
  heading?: string;
  pinned?: Snippet;
  chip?: Snippet;
  controls?: Snippet;
  scrollResetKey?: string | number;
};
