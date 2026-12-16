type YirCommunityRank = Readonly<{
  kind: 'top' | 'more';
  percent: number;
}>;

const TOP_BUCKETS = [
  { from: 99, percent: 1 },
  { from: 95, percent: 5 },
  { from: 90, percent: 10 },
  { from: 75, percent: 25 },
] as const;

const MIN_BEATS_PERCENT = 50;

export function toYirCommunityRank(
  beatsPercent: number,
): YirCommunityRank | null {
  if (beatsPercent < MIN_BEATS_PERCENT) return null;

  const bucket = TOP_BUCKETS.find(({ from }) => beatsPercent >= from);
  return bucket
    ? { kind: 'top', percent: bucket.percent }
    : { kind: 'more', percent: beatsPercent };
}
