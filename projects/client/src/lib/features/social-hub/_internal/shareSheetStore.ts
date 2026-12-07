import { BehaviorSubject } from 'rxjs';
import type { ShareSheetProps } from '../models/ShareSheetProps.ts';

type ShareSheetState = ShareSheetProps | null;

function createShareSheetStore() {
  const subject = new BehaviorSubject<ShareSheetState>(null);

  return {
    subscribe: subject.subscribe.bind(subject),
    open: (props: ShareSheetProps) => subject.next(props),
    close: () => subject.next(null),
  };
}

export const shareSheetStore = createShareSheetStore();
