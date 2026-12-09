import { describe, expect, it } from 'vitest';
import { toDockedHeaderPlan } from './toDockedHeaderPlan.ts';

describe('util: toDockedHeaderPlan', () => {
  it('should leave the bar alone without a page header', () => {
    expect(toDockedHeaderPlan({ variant: null, isScrolled: true })).toEqual({
      header: 'none',
      hasActions: false,
    });
  });

  it('should dock both variants once scrolled', () => {
    for (const variant of ['row', 'bar'] as const) {
      expect(toDockedHeaderPlan({ variant, isScrolled: true })).toEqual({
        header: 'docked',
        hasActions: true,
      });
    }
  });

  it('should show the page title at rest for bar only', () => {
    expect(toDockedHeaderPlan({ variant: 'bar', isScrolled: false })).toEqual({
      header: 'title',
      hasActions: true,
    });
    expect(toDockedHeaderPlan({ variant: 'row', isScrolled: false })).toEqual({
      header: 'none',
      hasActions: false,
    });
  });
});
