import type { HistoryNote } from '$lib/requests/models/HistoryNote.ts';

export type ChangePlayDateResult = 'changed' | 'note-not-moved' | 'failed';

type MoveNoteProps = {
  note: HistoryNote;
  historyId: number;
};

type ChangePlayDateDeps = {
  addPlay: (watchedAt: Date) => Promise<boolean>;
  removePlay: (historyId: number) => Promise<boolean>;
  findPlayId: (watchedAt: Date) => Promise<number | undefined>;
  moveNote: (props: MoveNoteProps) => Promise<boolean>;
};

type ChangePlayDateProps = {
  historyId: number;
  watchedAt: Date;
  note: HistoryNote | Nil;
  deps: ChangePlayDateDeps;
};

export async function changePlayDate({
  historyId,
  watchedAt,
  note,
  deps,
}: ChangePlayDateProps): Promise<ChangePlayDateResult> {
  if (!(await deps.addPlay(watchedAt))) return 'failed';
  if (!(await deps.removePlay(historyId))) return 'failed';
  if (!note) return 'changed';

  const newId = await deps.findPlayId(watchedAt);
  if (newId == null) return 'note-not-moved';

  const isMoved = await deps.moveNote({ note, historyId: newId });

  return isMoved ? 'changed' : 'note-not-moved';
}
