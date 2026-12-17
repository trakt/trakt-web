import { toastQuietHolds } from './toastQuietHolds.ts';

export function quietToasts(): () => void {
  const hold = Symbol('quiet-toasts');
  toastQuietHolds.next(new Set([...toastQuietHolds.value, hold]));

  return () => {
    toastQuietHolds.next(
      new Set([...toastQuietHolds.value].filter((item) => item !== hold)),
    );
  };
}
