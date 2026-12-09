import type { StreakSegment } from './StreakSegment.ts';

type FindActiveSegmentIndexParams = {
  segments: ReadonlyArray<StreakSegment>;
  today: Date;
};

export function findActiveSegmentIndex({
  segments,
  today,
}: FindActiveSegmentIndexParams): number {
  const yesterday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - 1,
  );

  return segments.findIndex(
    (segment) =>
      segment.end.getTime() === today.getTime() ||
      segment.end.getTime() === yesterday.getTime(),
  );
}
