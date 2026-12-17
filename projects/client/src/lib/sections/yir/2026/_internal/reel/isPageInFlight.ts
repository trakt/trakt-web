import { time } from '$lib/utils/timing/time.ts';

type PendingPage = Readonly<{ top: number; at: number; isForward: boolean }>;

type IsPageInFlightProps = Readonly<{
  pending: PendingPage | null;
  isForward: boolean;
  scrollTop: number;
  now: number;
  isAnimating: boolean;
}>;

const GLIDE_WINDOW = time.seconds(1);
const LANDED_PX = 2;

export function isPageInFlight({
  pending,
  isForward,
  scrollTop,
  now,
  isAnimating,
}: IsPageInFlightProps): boolean {
  if (!pending || pending.isForward !== isForward) return false;
  if (Math.abs(scrollTop - pending.top) <= LANDED_PX) return isAnimating;

  return now - pending.at < GLIDE_WINDOW;
}
