import { YIR_OPENS_AT } from './YIR_OPENS_AT.ts';

export function isYirOpen(year: number, now: Date): boolean {
  const opensAt = YIR_OPENS_AT[year];
  if (opensAt == null) return false;

  return now.getTime() >= Date.parse(opensAt);
}
