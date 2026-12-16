import { time } from '$lib/utils/timing/time.ts';
import { describe, expect, it } from 'vitest';
import { toYirMoment, YIR_ENTRY_DELAY } from './toYirMoment.ts';

const SEEN_AT = 1_000_000;

describe('toYirMoment', () => {
  it('should show nothing outside the year in review window', () => {
    expect(
      toYirMoment({ record: undefined, now: SEEN_AT, isInWindow: false }),
    ).to.equal(null);
  });

  it('should show the splash until it has been seen', () => {
    expect(
      toYirMoment({ record: undefined, now: SEEN_AT, isInWindow: true }),
    ).to.equal('splash');
  });

  it('should hold the entry back right after the splash', () => {
    expect(
      toYirMoment({
        record: { splashSeenAt: SEEN_AT },
        now: SEEN_AT + time.hours(47),
        isInWindow: true,
      }),
    ).to.equal(null);
  });

  it('should show the entry once the delay has passed', () => {
    expect(
      toYirMoment({
        record: { splashSeenAt: SEEN_AT },
        now: SEEN_AT + YIR_ENTRY_DELAY,
        isInWindow: true,
      }),
    ).to.equal('entry');
  });

  it('should hide the entry for good once dismissed', () => {
    expect(
      toYirMoment({
        record: { splashSeenAt: SEEN_AT, bannerDismissedAt: SEEN_AT + 1 },
        now: SEEN_AT + time.days(10),
        isInWindow: true,
      }),
    ).to.equal(null);
  });
});
