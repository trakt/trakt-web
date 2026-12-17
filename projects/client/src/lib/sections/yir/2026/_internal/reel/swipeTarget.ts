import { nextReelStop } from './nextReelStop.ts';

type SwipeTargetProps = Readonly<{
  stops: ReadonlyArray<number>;
  from: number;
  to: number;
}>;

const SWIPE_MIN = 24;

function nearestStop(stops: ReadonlyArray<number>, top: number) {
  return stops.reduce(
    (nearest, stop) =>
      Math.abs(stop - top) < Math.abs(nearest - top) ? stop : nearest,
    stops.at(0) ?? top,
  );
}

export function swipeTarget({ stops, from, to }: SwipeTargetProps): number {
  const moved = to - from;
  if (Math.abs(moved) < SWIPE_MIN) return nearestStop(stops, from);

  return (
    nextReelStop({ stops, from, isForward: moved > 0 }) ??
    nearestStop(stops, to)
  );
}
