import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';

export type WatchlistPromptProps = {
  media: MediaEntry;
  message: string;
  action?: { text: string; label: string; onAction: () => void };
  durationMs?: number;
  onClose: () => void;
};
