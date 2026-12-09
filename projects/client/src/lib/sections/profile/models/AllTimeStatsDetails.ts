import type { RatingDistribution } from '$lib/requests/models/UserStats.ts';

export type AllTimeStatsDetails = {
  playCount: number;
  minuteCount: number | null;
  episodeMinuteCount: number | null;
  movieMinuteCount: number | null;
  movieCount: number;
  showCount: number;
  episodeCount: number;
  commentCount: number;
  ratingCount: number;
  ratingDistribution: RatingDistribution | null;
  listCount: number | null;
  startedCount: number | null;
  finishedCount: number | null;
  droppedCount: number | null;
};
