import { BehaviorSubject } from 'rxjs';
import type { SpotlightContext } from './SpotlightContext.ts';
import { spotlightContextAccessors } from './spotlightContextAccessors.ts';

export function createSpotlightContext(): SpotlightContext {
  const isOpen = new BehaviorSubject<boolean>(false);

  const open = () => isOpen.next(true);
  const close = () => isOpen.next(false);
  const toggle = () => isOpen.next(!isOpen.value);

  return spotlightContextAccessors.provide(() => ({
    isOpen,
    open,
    close,
    toggle,
  }));
}
