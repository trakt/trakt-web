import type { AwardTimelineTick } from './models/AwardTimeline.ts';

type ToAwardTimelineTicksProps = {
  start: number;
  end: number;
  /** Years between labels: 10 on wide charts, 20 on a phone. */
  step: number;
  /** Axis width in pixels; 0 before it is measured. */
  width: number;
};

const YEAR_HALF_WIDTH = 16;
const NOW_WIDTH = 28;
const LABEL_GAP = 8;

/** Year labels under the axis, leaving room at its end for "Now". */
export function toAwardTimelineTicks({
  start,
  end,
  step,
  width,
}: ToAwardTimelineTicksProps): AwardTimelineTick[] {
  const range = Math.max(end - start, 1);
  const first = Math.ceil(start / step) * step;
  const count = Math.max(Math.floor((end - first) / step) + 1, 0);

  const fits = (x: number) => {
    if (width <= 0) return true;
    const center = (x / 100) * width;
    return (
      center - YEAR_HALF_WIDTH >= 0 &&
      center + YEAR_HALF_WIDTH + LABEL_GAP <= width - NOW_WIDTH
    );
  };

  return Array.from({ length: count }, (_, index) => first + index * step)
    .map((year) => ({
      key: `tick-${year}`,
      year,
      x: ((year - start) / range) * 100,
    }))
    .filter((tick) => tick.year < end && fits(tick.x));
}
