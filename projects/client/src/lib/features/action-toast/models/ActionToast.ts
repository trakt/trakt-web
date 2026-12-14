import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';

export type ActionToastAction = {
  text: string;
  label: string;
  onAction: () => void | Promise<void>;
};

export type ActionToast = {
  id: string;
  message: string;
  action?: ActionToastAction;
  variant?: 'default' | 'error';
  durationMs?: number;
  watchlisted?: MediaEntry;
};
