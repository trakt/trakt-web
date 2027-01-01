import type { Snippet } from 'svelte';

export type LoreStoryDialogProps = {
  label: string;
  title: string;
  subtitle?: string;
  /** Fills the window instead of a phone-sized column. */
  isWide?: boolean;
  cardKey: string | undefined;
  art: Snippet;
  progress: Snippet;
  controls?: Snippet;
  footer?: Snippet;
  canStep: (delta: 1 | -1) => boolean;
  onStep: (delta: 1 | -1) => void;
  onHold?: (isHolding: boolean) => void;
  onTogglePause?: () => void;
  onClose: () => void;
};
