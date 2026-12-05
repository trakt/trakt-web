type ListItemNoteChange = 'add' | 'edit' | 'delete';

type ListItemNoteChangeParams = {
  previous: string | Nil;
  next: string;
};

export function toListItemNoteChange({
  previous,
  next,
}: ListItemNoteChangeParams): ListItemNoteChange | null {
  const hadNote = Boolean(previous?.trim());
  const hasNote = Boolean(next.trim());

  if (!hadNote && !hasNote) return null;
  if (!hadNote) return 'add';
  if (!hasNote) return 'delete';

  return 'edit';
}
