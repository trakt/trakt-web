import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { EditModeContext } from './EditModeContext.ts';

export const editModeContextAccessors = defineContext<EditModeContext>();
