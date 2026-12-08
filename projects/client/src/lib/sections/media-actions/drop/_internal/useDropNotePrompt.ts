import type { DropNoteContext } from './DropNoteContext.ts';
import { dropNoteContextAccessors } from './dropNoteContextAccessors.ts';

export function useDropNotePrompt(): DropNoteContext | undefined {
  try {
    return dropNoteContextAccessors.find();
  } catch {
    return undefined;
  }
}
