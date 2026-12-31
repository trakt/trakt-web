import { time } from '$lib/utils/timing/time.ts';

const SAVE_WINDOW = time.seconds(10);

type CanDealTonightProps = {
  savedAt: number | null;
  now: number;
};

export function canDealTonight({ savedAt, now }: CanDealTonightProps): boolean {
  return savedAt !== null && now - savedAt < SAVE_WINDOW;
}
