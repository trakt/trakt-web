import { NOOP_FN } from '$lib/utils/constants.ts';
import { whenIdle } from '../whenIdle.ts';

const BATCH_SIZE = 4;

type Cancel = () => void;

function load(url: string): Promise<void> {
  return new Promise((resolve) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = url;
  });
}

export function warmImages(urls: ReadonlyArray<string>): Cancel {
  let isCancelled = false;
  let cancelPending: Cancel = NOOP_FN;

  const next = (index: number) => {
    if (isCancelled || index >= urls.length) return;

    cancelPending = whenIdle(async () => {
      if (isCancelled) return;
      await Promise.all(urls.slice(index, index + BATCH_SIZE).map(load));
      next(index + BATCH_SIZE);
    });
  };

  next(0);

  return () => {
    isCancelled = true;
    cancelPending();
  };
}
