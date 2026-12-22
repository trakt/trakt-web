import { time } from '$lib/utils/timing/time.ts';

export const REVIEW_PREPARING_POLL = {
  pollInterval: time.seconds(30),
  delayedAfter: time.minutes(10),
  timeout: time.minutes(45),
} as const;
