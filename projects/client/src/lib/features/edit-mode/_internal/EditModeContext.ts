import type { BehaviorSubject } from 'rxjs';

export type EditModeContext = {
  isEditMode: BehaviorSubject<boolean>;
};
