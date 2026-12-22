import { Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { settleNavigation } from './settleNavigation.ts';

const collect = () => {
  const source = new Subject<number>();
  const received: number[] = [];
  source.pipe(settleNavigation()).subscribe((value) => received.push(value));

  return { source, received };
};

describe('util: settleNavigation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should pass the first value without waiting', () => {
    const { source, received } = collect();

    source.next(1);

    expect(received).toEqual([1]);
  });

  it('should pass values that are spaced out without waiting', () => {
    const { source, received } = collect();

    source.next(1);
    vi.advanceTimersByTime(300);
    source.next(2);

    expect(received).toEqual([1, 2]);
  });

  it('should pass only the last value of a rapid run', () => {
    const { source, received } = collect();

    source.next(1);
    [2, 3, 4].forEach((value) => {
      vi.advanceTimersByTime(100);
      source.next(value);
    });
    expect(received).toEqual([1]);

    vi.advanceTimersByTime(300);
    expect(received).toEqual([1, 4]);
  });
});
