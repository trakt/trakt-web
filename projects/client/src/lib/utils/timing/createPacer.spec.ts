import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPacer } from './createPacer.ts';
import { time } from './time.ts';

describe('util: createPacer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should let the first call through right away', async () => {
    const pace = createPacer(time.seconds(1));
    const passed = vi.fn();

    pace().then(passed);
    await vi.advanceTimersByTimeAsync(0);

    expect(passed).toHaveBeenCalledTimes(1);
  });

  it('should space consecutive calls by the interval', async () => {
    const pace = createPacer(time.seconds(1));
    const passed = vi.fn();

    pace().then(() => passed('first'));
    pace().then(() => passed('second'));
    pace().then(() => passed('third'));

    await vi.advanceTimersByTimeAsync(0);
    expect(passed).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(time.seconds(1));
    expect(passed).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(time.seconds(1));
    expect(passed).toHaveBeenLastCalledWith('third');
  });

  it('should not wait when the interval already passed', async () => {
    const pace = createPacer(time.seconds(1));
    const passed = vi.fn();

    await pace();
    await vi.advanceTimersByTimeAsync(time.seconds(2));
    pace().then(passed);
    await vi.advanceTimersByTimeAsync(0);

    expect(passed).toHaveBeenCalledTimes(1);
  });

  it('should reject when aborted while waiting', async () => {
    const pace = createPacer(time.seconds(1));
    const controller = new AbortController();

    await pace();
    const waiting = pace(controller.signal);
    controller.abort();

    await expect(waiting).rejects.toBeDefined();
  });
});
