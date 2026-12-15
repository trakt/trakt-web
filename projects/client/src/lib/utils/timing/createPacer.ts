import { delay } from './delay.ts';

export function createPacer(interval: number) {
  let nextSlot = 0;

  return (signal?: AbortSignal): Promise<void> => {
    const now = Date.now();
    const slot = Math.max(now, nextSlot);
    nextSlot = slot + interval;

    if (slot === now) return Promise.resolve();
    return delay(slot - now, signal);
  };
}
