import type { Snippet } from 'svelte';

export type LoreStoryDialogProps = {
  label: string;
  title: string;
  subtitle?: string;
  cardKey: string | undefined;
  art: Snippet;
  progress: Snippet;
  controls?: Snippet;
  footer?: Snippet;
  onStep: (delta: number) => void;
  onHold?: (isHolding: boolean) => void;
  onTogglePause?: () => void;
  onClose: () => void;
};
