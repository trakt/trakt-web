import { time } from '$lib/utils/timing/time.ts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runViewTransition } from './runViewTransition.ts';

function stubAbortedTransition() {
  const aborted = new DOMException(
    'Transition was aborted because of invalid state. Viewport size changed',
    'InvalidStateError',
  );

  const startViewTransition = vi.fn((update: () => Promise<void>) => {
    const updateCallbackDone = update();

    return {
      ready: Promise.reject(aborted),
      finished: updateCallbackDone,
      updateCallbackDone,
      skipTransition: vi.fn(),
    };
  });

  vi.stubGlobal('document', { startViewTransition });
}

describe('util: runViewTransition', () => {
  const rejections: unknown[] = [];
  const collect = (reason: unknown) => rejections.push(reason);

  afterEach(() => {
    process.off('unhandledRejection', collect);
    rejections.length = 0;
    vi.unstubAllGlobals();
  });

  it('should not leave an unhandled rejection when the viewport changes mid transition', async () => {
    process.on('unhandledRejection', collect);
    stubAbortedTransition();
    const update = vi.fn(() => Promise.resolve());
    const onFinish = vi.fn();

    runViewTransition({ update, onFinish });
    await new Promise((resolve) => setTimeout(resolve, time.seconds(0.01)));

    expect(update).toHaveBeenCalledOnce();
    expect(onFinish).toHaveBeenCalledOnce();
    expect(rejections).toEqual([]);
  });
});
