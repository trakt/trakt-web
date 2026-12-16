import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useIsYirOpen } from './useIsYirOpen.ts';

const collect = (year: number) => {
  const values: boolean[] = [];
  const subscription = useIsYirOpen(year).subscribe((value) =>
    values.push(value),
  );

  return { values, subscription };
};

describe('useIsYirOpen', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should open on its own once the opening time passes', () => {
    vi.setSystemTime(new Date('2026-12-17T07:59:00Z'));
    const { values, subscription } = collect(2026);

    expect(values).toEqual([false]);

    vi.advanceTimersByTime(60_000);
    expect(values).toEqual([false, true]);
    subscription.unsubscribe();
  });

  it('should be open right away after the opening time', () => {
    vi.setSystemTime(new Date('2026-12-17T08:00:01Z'));
    const { values, subscription } = collect(2026);

    expect(values).toEqual([true]);
    subscription.unsubscribe();
  });

  it('should stay closed for a year without an opening time', () => {
    vi.setSystemTime(new Date('2027-12-31T23:00:00Z'));
    const { values, subscription } = collect(2027);

    expect(values).toEqual([false]);
    subscription.unsubscribe();
  });
});
