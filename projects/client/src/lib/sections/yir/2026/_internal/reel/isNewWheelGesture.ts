import { time } from '$lib/utils/timing/time.ts';

type IsNewWheelGestureProps = Readonly<{
  gap: number;
  sincePage: number;
  delta: number;
  previousDelta: number;
}>;

const WHEEL_QUIET = time.seconds(0.2);
const PAGE_COOLDOWN = time.seconds(0.4);
const RISE = 1.5;
const RISE_MIN = 8;

function isRising(delta: number, previousDelta: number) {
  const size = Math.abs(delta);
  return size >= RISE_MIN && size > Math.abs(previousDelta) * RISE;
}

export function isNewWheelGesture({
  gap,
  sincePage,
  delta,
  previousDelta,
}: IsNewWheelGestureProps): boolean {
  if (gap > WHEEL_QUIET) return true;
  if (Math.sign(delta) !== Math.sign(previousDelta)) return true;

  return sincePage > PAGE_COOLDOWN && isRising(delta, previousDelta);
}
