const YIR_OPENS_AT = new Date('2026-12-17T08:00:00Z');

export function isYirOpen(now: Date): boolean {
  return now >= YIR_OPENS_AT;
}
