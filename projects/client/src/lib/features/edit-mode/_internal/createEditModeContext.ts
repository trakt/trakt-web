import { BehaviorSubject } from 'rxjs';
import { editModeContextAccessors } from './editModeContextAccessors.ts';

export function createEditModeContext() {
  const ctx = editModeContextAccessors.provide(() => ({
    isEditMode: new BehaviorSubject(false),
  }));

  return ctx;
}
