import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { BehaviorSubject } from 'rxjs';

export type HistoryChangeDateEntry = HistoryEntry;

type HistoryChangeDateState = HistoryChangeDateEntry | null;

function createHistoryChangeDateStore() {
  const subject = new BehaviorSubject<HistoryChangeDateState>(null);

  return {
    subscribe: subject.subscribe.bind(subject),
    open: (entry: HistoryChangeDateEntry) => subject.next(entry),
    close: () => subject.next(null),
  };
}

export const historyChangeDateStore = createHistoryChangeDateStore();
