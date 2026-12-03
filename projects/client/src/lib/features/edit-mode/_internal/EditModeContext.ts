import type { BehaviorSubject } from 'rxjs';
import type { createHiddenSectionsStore } from './createHiddenSectionsStore.ts';
import type { createSectionOrderStore } from './createSectionOrderStore.ts';
import type { createSectionRegistry } from './createSectionRegistry.ts';

export const EDIT_MODE_CONTEXT_KEY = Symbol('edit-mode-context');

export type EditModeContext = {
  isEditMode: BehaviorSubject<boolean>;
  hiddenSections: ReturnType<typeof createHiddenSectionsStore>;
  sectionOrder: ReturnType<typeof createSectionOrderStore>;
  sectionRegistry: ReturnType<typeof createSectionRegistry>;
};
