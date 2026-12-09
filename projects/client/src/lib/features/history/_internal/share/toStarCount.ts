const STAR_STEP = 2;
const MAX_STARS = 5;

export function toStarCount(rating: number | Nil): number | null {
  if (!rating || rating < 1) return null;

  return Math.min(MAX_STARS, Math.ceil(rating / STAR_STEP));
}
