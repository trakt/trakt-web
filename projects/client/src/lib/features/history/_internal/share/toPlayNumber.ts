type Play = { id: number; watchedAt: Date };

type ToPlayNumberProps = {
  plays: ReadonlyArray<Play>;
  id: number;
};

export function toPlayNumber({ plays, id }: ToPlayNumberProps): number | null {
  const ordered = [...plays].sort(
    (a, b) => a.watchedAt.getTime() - b.watchedAt.getTime() || a.id - b.id,
  );
  const index = ordered.findIndex((play) => play.id === id);

  return index === -1 ? null : index + 1;
}
