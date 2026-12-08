import type { DropNoteContext } from './DropNoteContext.ts';
import { dropNoteContextAccessors } from './dropNoteContextAccessors.ts';

export function createDropNoteContext(context: DropNoteContext) {
  dropNoteContextAccessors.set(context);
}
