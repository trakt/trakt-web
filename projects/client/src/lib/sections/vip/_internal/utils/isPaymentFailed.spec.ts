import { describe, expect, it } from 'vitest';
import { isPaymentFailed } from './isPaymentFailed.ts';

const now = new Date('2026-12-27T12:00:00Z');
const overdue = {
  type: 'yearly',
  gateway: 'stripe',
  isCancelled: false,
  expiresAt: new Date('2026-12-14T12:00:00Z'),
} as const;

describe('util: isPaymentFailed', () => {
  it('should be true for a card renewal that is overdue', () => {
    expect(
      isPaymentFailed({ subscription: overdue, now, isReported: false }),
    ).toBe(true);
  });

  it('should wait three days in case the charge is only late', () => {
    const subscription = {
      ...overdue,
      expiresAt: new Date('2026-12-26T12:00:00Z'),
    };

    expect(isPaymentFailed({ subscription, now, isReported: false })).toBe(
      false,
    );
    expect(isPaymentFailed({ subscription, now, isReported: true })).toBe(true);
  });

  it.each([
    ['a missing subscription', null],
    ['a cancelled one', { ...overdue, isCancelled: true }],
    ['a lifetime one', { ...overdue, type: 'life' as const }],
    ['another gateway', { ...overdue, gateway: 'apple' as const }],
    ['no end date', { ...overdue, expiresAt: null }],
    [
      'one that is still paid',
      { ...overdue, expiresAt: new Date('2027-01-14T12:00:00Z') },
    ],
    [
      'one that ended long ago',
      { ...overdue, expiresAt: new Date('2026-10-14T12:00:00Z') },
    ],
  ])('should be false for %s', (_, subscription) => {
    expect(isPaymentFailed({ subscription, now, isReported: true })).toBe(
      false,
    );
  });
});
