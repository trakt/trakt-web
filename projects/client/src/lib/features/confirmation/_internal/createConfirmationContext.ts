import { BehaviorSubject } from 'rxjs';
import { confirmationContextAccessors } from './confirmationContextAccessors.ts';
import type {
  ConfirmationContext,
  ConfirmationRequest,
} from './ConfirmationContext.ts';

export function createConfirmationContext(): ConfirmationContext {
  const activeConfirmation = new BehaviorSubject<ConfirmationRequest | Nil>(
    null,
  );

  const showConfirmation = (request: ConfirmationRequest) => {
    activeConfirmation.next(request);
  };

  const hideConfirmation = () => {
    activeConfirmation.next(null);
  };

  return confirmationContextAccessors.provide(() => ({
    showConfirmation,
    hideConfirmation,
    activeConfirmation,
  }));
}
