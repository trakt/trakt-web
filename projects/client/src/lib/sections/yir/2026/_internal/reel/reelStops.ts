export function reelStops(
  sceneStops: ReadonlyArray<number>,
): ReadonlyArray<number> {
  return [...new Set(sceneStops)].toSorted((a, b) => a - b);
}
