import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import type { Snippet } from 'svelte';
import type { HistoryMenuTarget } from './HistoryMenuTarget.ts';

export type HistoryRowActions = {
  noteFor: (entry: HistoryEntry) => string | Nil;
  onShare: (entry: HistoryEntry) => void;
  onEditNote: (entry: HistoryEntry) => void;
  menu?: Snippet<[HistoryMenuTarget]>;
};
