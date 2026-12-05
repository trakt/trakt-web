import { BehaviorSubject } from 'rxjs';
import type { ListItemNoteTarget } from '../models/ListItemNoteTarget.ts';

function createListItemNoteDrawerStore() {
  const subject = new BehaviorSubject<ListItemNoteTarget | null>(null);

  return {
    subscribe: subject.subscribe.bind(subject),
    open: (target: ListItemNoteTarget) => subject.next(target),
    close: () => subject.next(null),
  };
}

export const listItemNoteDrawerStore = createListItemNoteDrawerStore();
