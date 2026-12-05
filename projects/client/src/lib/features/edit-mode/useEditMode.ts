import { BehaviorSubject, type Observable } from 'rxjs';
import { getContext } from 'svelte';
import { NOOP_FN } from '../../utils/constants.ts';
import { getEditModeContext } from './_internal/getEditModeContext.ts';
import {
  ORDERED_SECTION_CONTEXT_KEY,
  type OrderedSectionContext,
} from './_internal/OrderedSectionContext.ts';

// If these values are changed, also update edit-mode.css
const editModeClass = 'trakt-edit-mode';
const editModeHiddenClass = 'is-hidden';

type ActionReturn<T> = {
  update?: (param: T) => void;
  destroy: () => void;
};

type EditModeSection = {
  isHidden: Observable<boolean>;
  action: (node: HTMLElement) => ActionReturn<void>;
  /** Lists the section in the edit sections drawer while it is on the page. */
  register: (
    node: HTMLElement,
    title: string | Nil,
  ) => ActionReturn<string | Nil>;
};

type UseEditModeReturn = {
  isEditMode: BehaviorSubject<boolean>;
  toggle: () => void;
  exit: () => void;
  section: (id: string) => EditModeSection;
};

const noopAction = () => ({ destroy: NOOP_FN });

export function useEditMode(): UseEditModeReturn {
  const context = getEditModeContext();
  const orderId = getContext<OrderedSectionContext | undefined>(
    ORDERED_SECTION_CONTEXT_KEY,
  );

  if (!context) {
    const falseSubject = new BehaviorSubject<boolean>(false);
    return {
      isEditMode: falseSubject,
      toggle: NOOP_FN,
      exit: NOOP_FN,
      section: () => ({
        isHidden: falseSubject,
        action: noopAction,
        register: noopAction,
      }),
    };
  }

  const { isEditMode, hiddenSections, sectionRegistry } = context;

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
      const isHidden = hiddenSections.isHidden(id);

      return {
        isHidden,
        action: (node: HTMLElement) => {
          const editModeSubscription = isEditMode.subscribe((value) =>
            node.classList.toggle(editModeClass, value),
          );
          const hiddenSubscription = isHidden.subscribe((value) =>
            node.classList.toggle(editModeHiddenClass, value),
          );

          return {
            destroy() {
              editModeSubscription.unsubscribe();
              hiddenSubscription.unsubscribe();
            },
          };
        },
        register: (node: HTMLElement, title: string | Nil) => {
          const update = (nextTitle: string | Nil) => {
            if (!nextTitle) {
              sectionRegistry.unregister(node);
              return;
            }

            sectionRegistry.register({
              id,
              title: nextTitle,
              orderId: orderId?.(),
              node,
            });
          };

          update(title);

          return {
            update,
            destroy: () => sectionRegistry.unregister(node),
          };
        },
      };
    },
  };
}
