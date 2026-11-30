type CountMessage = (params: { count: number }) => string;

/**
 * Picks the singular or plural message for a count. The project's Paraglide
 * setup does not compile ICU `plural` syntax, so each unit is authored as a
 * singular/plural key pair (`yir_unit_show` / `yir_unit_shows`) and selected
 * here by count.
 */
export function toPluralMessage(
  count: number,
  one: CountMessage,
  other: CountMessage,
): string {
  return count === 1 ? one({ count }) : other({ count });
}
