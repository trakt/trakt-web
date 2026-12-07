type ResolveSectionOrderParams = {
  stored: ReadonlyArray<string>;
  defaults: ReadonlyArray<string>;
};

/**
 * The saved order with unknown ids dropped, duplicates removed and any
 * section missing from the saved order appended in its default order.
 */
export function resolveSectionOrder({
  stored,
  defaults,
}: ResolveSectionOrderParams): string[] {
  const known = new Set(defaults);
  const kept = [...new Set(stored)].filter((id) => known.has(id));
  const missing = defaults.filter((id) => !kept.includes(id));

  return [...kept, ...missing];
}
