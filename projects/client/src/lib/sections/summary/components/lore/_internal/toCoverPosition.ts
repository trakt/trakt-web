const COVER_POSITIONS = [50, 22, 78, 36, 64, 8, 92];

export function toCoverPosition(index: number) {
  return COVER_POSITIONS.at(index % COVER_POSITIONS.length) ?? 50;
}
