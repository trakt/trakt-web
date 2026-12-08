import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { DropNoteContext } from './DropNoteContext.ts';

export const dropNoteContextAccessors = defineContext<DropNoteContext>();
