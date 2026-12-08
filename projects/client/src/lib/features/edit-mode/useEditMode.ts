import { BehaviorSubject, Observable } from 'rxjs';
import type { Attachment } from 'svelte/attachments';
import { useCollapsedSection } from '../../stores/useCollapsedSection.ts';
import { NOOP_FN } from '../../utils/constants.ts';
import { editModeContextAccessors } from './_internal/editModeContextAccessors.ts';

const hiddenSectionPrefix = 'hidden_section';

// If these values are changed, also update edit-mode.css
const editModeClass = 'trakt-edit-mode';
const editModeHiddenClass = 'is-hidden';

type EditModeSection = {
  toggle: () => void;
  isHidden: Observable<boolean>;
  attach: Attachment<HTMLElement>;
};

type UseEditModeReturn = {
  isEditMode: BehaviorSubject<boolean>;
  toggle: () => void;
  exit: () => void;
  section: (id: string) => EditModeSection;
};

export function useEditMode(): UseEditModeReturn {
  const context = editModeContextAccessors.find();

  if (!context) {
    const falseSubject = new BehaviorSubject<boolean>(false);
    return {
      isEditMode: falseSubject,
      toggle: NOOP_FN,
      exit: NOOP_FN,
      section: () => ({
        attach: NOOP_FN,
        toggle: NOOP_FN,
        isHidden: falseSubject,
      }),
    };
  }

  const { isEditMode } = context;

  function toggle() {
    isEditMode.next(!isEditMode.value);
  }

  function exit() {
    isEditMode.next(false);
  }

  return {
    isEditMode,
    toggle,
    exit,
    section: (id: string) => {
      const section = useCollapsedSection(`${hiddenSectionPrefix}_${id}`);

      return {
        toggle: section.toggle,
        isHidden: section.isCollapsed,
        attach: (node) => {
          const editModeSubscription = isEditMode.subscribe((value) =>
            node.classList.toggle(editModeClass, value),
          );
          const hiddenSubscription = section.isCollapsed.subscribe((value) =>
            node.classList.toggle(editModeHiddenClass, value),
          );

          return () => {
            editModeSubscription.unsubscribe();
            hiddenSubscription.unsubscribe();
          };
        },
      };
    },
  };
}
