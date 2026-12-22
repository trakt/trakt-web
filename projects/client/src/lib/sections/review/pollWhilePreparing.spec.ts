import { time } from '$lib/utils/timing/time.ts';
import { BehaviorSubject, of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pollWhilePreparing } from './pollWhilePreparing.ts';

const setup = (initial: boolean) => {
  const isPreparing = new BehaviorSubject(initial);
  const refetch = vi.fn().mockResolvedValue(undefined);
  const onReady = vi.fn();
  const states: Array<string | null> = [];

  const subscription = pollWhilePreparing({
    query: of({ refetch }),
    isPreparing,
    pollInterval: time.seconds(30),
    delayedAfter: time.minutes(1),
    timeout: time.minutes(2),
    onReady,
  }).subscribe((state) => states.push(state));

  return { isPreparing, refetch, onReady, states, subscription };
};

describe('util: pollWhilePreparing', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('should not poll when nothing is being prepared', async () => {
    const { refetch, onReady, states } = setup(false);
    await vi.advanceTimersByTimeAsync(time.minutes(5));

    expect(states).toEqual([null]);
    expect(refetch).not.toHaveBeenCalled();
    expect(onReady).not.toHaveBeenCalled();
  });

  it('should poll until it is ready', async () => {
    const { isPreparing, refetch, onReady, states } = setup(true);
    await vi.advanceTimersByTimeAsync(time.seconds(59));
    expect(refetch).toHaveBeenCalledTimes(1);

    isPreparing.next(false);
    await vi.advanceTimersByTimeAsync(time.minutes(5));

    expect(refetch).toHaveBeenCalledTimes(1);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(states).toEqual(['preparing', null]);
  });

  it('should keep polling once it is delayed', async () => {
    const { isPreparing, refetch, onReady, states } = setup(true);
    await vi.advanceTimersByTimeAsync(time.seconds(95));
    expect(states).toEqual(['preparing', 'delayed']);
    expect(refetch).toHaveBeenCalledTimes(3);

    isPreparing.next(false);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(states).toEqual(['preparing', 'delayed', null]);
  });

  it('should stop polling after the timeout', async () => {
    const { refetch, states } = setup(true);
    await vi.advanceTimersByTimeAsync(time.minutes(2));
    const calls = refetch.mock.calls.length;
    await vi.advanceTimersByTimeAsync(time.minutes(5));

    expect(refetch).toHaveBeenCalledTimes(calls);
    expect(states).toEqual(['preparing', 'delayed']);
  });
});
