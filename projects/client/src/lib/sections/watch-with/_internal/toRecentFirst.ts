type WithId = { id: number };

export function toRecentFirst<T extends WithId>(
  friends: ReadonlyArray<T>,
  recentIds: ReadonlyArray<number>,
): T[] {
  const rankById = new Map(recentIds.map((id, index) => [id, index]));
  const rankOf = ({ id }: T) => rankById.get(id) ?? recentIds.length;

  return friends.toSorted((a, b) => rankOf(a) - rankOf(b));
}
