import { distinctUntilChanged, map } from 'rxjs';
import { toastQuietHolds } from './toastQuietHolds.ts';

export const isToastQuiet = toastQuietHolds.pipe(
  map((holds) => holds.size > 0),
  distinctUntilChanged(),
);
