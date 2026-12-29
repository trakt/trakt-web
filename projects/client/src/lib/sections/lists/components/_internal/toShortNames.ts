export function toShortNames(
  people: ReadonlyArray<{ name: string }>,
): string | undefined {
  const [first, ...others] = people;

  return others.length > 0 ? `${first?.name} +${others.length}` : first?.name;
}
