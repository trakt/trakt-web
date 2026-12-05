import { getContext } from 'svelte';
import {
  EDIT_MODE_CONTEXT_KEY,
  type EditModeContext,
} from './EditModeContext.ts';

export function getEditModeContext(): EditModeContext | undefined {
  return getContext<EditModeContext | undefined>(EDIT_MODE_CONTEXT_KEY);
}
