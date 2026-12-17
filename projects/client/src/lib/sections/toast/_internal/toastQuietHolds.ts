import { BehaviorSubject } from 'rxjs';

export const toastQuietHolds = new BehaviorSubject<ReadonlySet<symbol>>(
  new Set(),
);
