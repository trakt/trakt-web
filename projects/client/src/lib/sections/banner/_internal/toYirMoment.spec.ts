import { describe, expect, it } from 'vitest';
import { toYirMoment } from './toYirMoment.ts';

const SEEN_AT = 1_000_000;

describe('toYirMoment', () => {
  it('should show nothing outside the year in review window', () => {
    expect(toYirMoment({ record: undefined, isInWindow: false })).to.equal(
      null,
    );
  });

  it('should show the splash until it has been seen', () => {
    expect(toYirMoment({ record: undefined, isInWindow: true })).to.equal(
      'splash',
    );
  });

  it('should show the entry right after the splash', () => {
    expect(
      toYirMoment({ record: { splashSeenAt: SEEN_AT }, isInWindow: true }),
    ).to.equal('entry');
  });

  it('should keep a compact entry once dismissed', () => {
    expect(
      toYirMoment({
        record: { splashSeenAt: SEEN_AT, bannerDismissedAt: SEEN_AT + 1 },
        isInWindow: true,
      }),
    ).to.equal('compact');
  });
});
