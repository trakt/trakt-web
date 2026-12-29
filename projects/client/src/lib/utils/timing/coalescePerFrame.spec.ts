import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { coalescePerFrame } from './coalescePerFrame.ts';

describe('util: coalescePerFrame', () => {
  const frames = new Map<number, FrameRequestCallback>();
  const callback = vi.fn();

  const runFrame = () => {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((run) => run(0));
  };

  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => {
      const id = frames.size + 1;
      frames.set(id, run);
      return id;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  });

  afterEach(() => {
    frames.clear();
    vi.unstubAllGlobals();
  });

  it('should run once for several calls in one frame', () => {
    const { schedule } = coalescePerFrame(callback);

    schedule();
    schedule();
    runFrame();

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should run again on the next frame', () => {
    const { schedule } = coalescePerFrame(callback);

    schedule();
    runFrame();
    schedule();
    runFrame();

    expect(callback).toHaveBeenCalledTimes(2);
  });

  it('should not run after it is cancelled', () => {
    const { schedule, cancel } = coalescePerFrame(callback);

    schedule();
    cancel();
    runFrame();

    expect(callback).not.toHaveBeenCalled();
  });
});
