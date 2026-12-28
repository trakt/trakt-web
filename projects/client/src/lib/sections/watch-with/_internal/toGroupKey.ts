export function toGroupKey(members: ReadonlyArray<{ id: number }>): string {
  return members
    .map(({ id }) => id)
    .toSorted((a, b) => a - b)
    .join();
}
