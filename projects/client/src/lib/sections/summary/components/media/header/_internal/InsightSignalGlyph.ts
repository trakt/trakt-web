export type InsightSignalGlyph = {
  segments: number;
  filled: number;
  /* Set when the ring is one arc filled to this share, 0-100. */
  percent: number | null;
  /* Set when the centre prints a value instead of the signal's icon. */
  center: string | null;
};
