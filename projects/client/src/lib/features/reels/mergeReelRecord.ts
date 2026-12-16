import type { ReelRecord } from './models/ReelRecord.ts';

function earliest(a: number | Nil, b: number | Nil): number | Nil {
  if (a == null) return b;
  if (b == null) return a;
  return Math.min(a, b);
}

export function mergeReelRecord(
  local: ReelRecord,
  remote: ReelRecord,
): ReelRecord {
  return {
    seenAt: earliest(local.seenAt, remote.seenAt),
  };
}
