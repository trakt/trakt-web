import { time } from '$lib/utils/timing/time.ts';

const FRAME = time.seconds(1) / 60;
const MAX_FRAMES = 3;

export function createFrameClock() {
  let last = 0;

  return (now: number) => {
    const frames = last === 0 ? 1 : Math.min((now - last) / FRAME, MAX_FRAMES);
    last = now;

    return frames;
  };
}
