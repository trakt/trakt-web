import { time } from '$lib/utils/timing/time.ts';

export const RECENTLY_WATCHED_WINDOW = time.days(1);
export const SHOW_BINGE_WINDOW = time.days(7);
export const SHOW_BINGE_EPISODE_THRESHOLD = 3;
export const DISMISSAL_STORAGE_KEY = 'rate_now_toast_dismissed';
export const SHARE_PROMPT_DURATION = time.seconds(8);
