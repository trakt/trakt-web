export function toRevealedSlugs(raw: unknown): ReadonlyArray<string> {
  if (!Array.isArray(raw)) return [];

  return raw.filter(
    (slug): slug is string => typeof slug === 'string' && slug.length > 0,
  );
}
