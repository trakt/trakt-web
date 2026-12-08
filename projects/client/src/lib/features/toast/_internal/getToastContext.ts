import { toastContextAccessors } from './toastContextAccessors.ts';

export function getToastContext() {
  return toastContextAccessors.get();
}
