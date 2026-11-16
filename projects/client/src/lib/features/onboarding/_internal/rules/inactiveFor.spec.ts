import { time } from '$lib/utils/timing/time.ts';
import { describe, expect, it } from 'vitest';
import { inactiveFor } from './inactiveFor.ts';

const retires = inactiveFor({ days: 60 });

function context({
  lastActivityAt,
  now,
}: {
  lastActivityAt: number | null;
  now: number;
}) {
  return {
    count: () => 0,
    isDoneByAction: () => false,
    lastActivityAt,
    now,
  };
}

describe('rule: inactiveFor', () => {
  it('should not retire a set that never started', () => {
    expect(
      retires(context({ lastActivityAt: null, now: time.days(365) })),
    ).toBe(false);
  });

  it('should not retire before the idle window ends', () => {
    expect(retires(context({ lastActivityAt: 0, now: time.days(59) }))).toBe(
      false,
    );
  });

  it('should retire once the idle window ends', () => {
    expect(retires(context({ lastActivityAt: 0, now: time.days(60) }))).toBe(
      true,
    );
  });
});
