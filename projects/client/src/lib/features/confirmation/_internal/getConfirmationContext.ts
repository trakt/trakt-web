import type { ConfirmationContext } from './ConfirmationContext.ts';
import { confirmationContextAccessors } from './confirmationContextAccessors.ts';

export function getConfirmationContext(): ConfirmationContext {
  return confirmationContextAccessors.get();
}
