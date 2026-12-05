import type { UserLimits } from '$lib/requests/models/UserLimits.ts';

// FIXME: extract generic util to check any limit
export function isAtNoteLimit(limits: UserLimits, isVip: boolean) {
  const limit = limits.totalNotes;
  const current = limit.current;

  return isVip ? current >= limit.vip : current >= limit.free;
}
