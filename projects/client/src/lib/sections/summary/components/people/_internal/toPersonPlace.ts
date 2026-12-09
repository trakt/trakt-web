/**
 * The broadest part of a birthplace ("Stockholm, Sweden" -> "Sweden"), which is
 * what the kicker has room for.
 */
export function toPersonPlace(birthplace: string | Nil): string | null {
  const place = birthplace?.split(',').at(-1)?.trim();

  return place ? place : null;
}
