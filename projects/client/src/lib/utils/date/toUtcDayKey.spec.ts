import { describe, expect, it } from 'vitest';
import { toUtcDayKey } from './toUtcDayKey.ts';

describe('util: toUtcDayKey', () => {
  it('should format the date as a UTC calendar day', () => {
    expect(toUtcDayKey(new Date('2026-09-23T23:59:59Z'))).to.equal(
      '2026-09-23',
    );
  });
});
