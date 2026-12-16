import { describe, expect, it } from 'vitest';
import { isYirOpen } from './isYirOpen.ts';

describe('isYirOpen', () => {
  it('should be closed before 09:00 CET on December 17th', () => {
    expect(isYirOpen(2026, new Date('2026-12-17T07:59:59Z'))).to.equal(false);
  });

  it('should open at 09:00 CET on December 17th', () => {
    expect(isYirOpen(2026, new Date('2026-12-17T08:00:00Z'))).to.equal(true);
  });

  it('should open at the same instant in every timezone', () => {
    expect(isYirOpen(2026, new Date('2026-12-17T17:00:00+09:00'))).to.equal(
      true,
    );
    expect(isYirOpen(2026, new Date('2026-12-16T23:59:59-08:00'))).to.equal(
      false,
    );
  });

  it('should stay closed for years without an opening time', () => {
    expect(isYirOpen(2027, new Date('2028-01-15T12:00:00Z'))).to.equal(false);
  });
});
