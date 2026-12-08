import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { ConfirmationContext } from './ConfirmationContext.ts';

export const confirmationContextAccessors =
  defineContext<ConfirmationContext>();
