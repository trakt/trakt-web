import type { YirRailProgress } from './YirRailProgress.ts';

type RailMetrics = {
  readonly scrolled: number;
  readonly scrollWidth: number;
  readonly clientWidth: number;
  readonly step: number;
};

const EDGE_TOLERANCE = 1;

export function railProgress({
  scrolled,
  scrollWidth,
  clientWidth,
  step,
}: RailMetrics): YirRailProgress | null {
  const overflow = scrollWidth - clientWidth;
  if (overflow < EDGE_TOLERANCE || step <= 0) return null;

  const pages = Math.max(2, 1 + Math.ceil((overflow - EDGE_TOLERANCE) / step));
  const offset = Math.abs(scrolled);

  if (offset >= overflow - EDGE_TOLERANCE) {
    return { pages, active: pages - 1 };
  }

  return { pages, active: Math.min(pages - 2, Math.round(offset / step)) };
}
