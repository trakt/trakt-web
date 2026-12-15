type NextReelStopProps = Readonly<{
  stops: ReadonlyArray<number>;
  from: number;
  isForward: boolean;
}>;

const TOLERANCE = 2;

export function nextReelStop({
  stops,
  from,
  isForward,
}: NextReelStopProps): number | null {
  const next = isForward
    ? stops.find((stop) => stop > from + TOLERANCE)
    : stops.findLast((stop) => stop < from - TOLERANCE);

  return next ?? null;
}
