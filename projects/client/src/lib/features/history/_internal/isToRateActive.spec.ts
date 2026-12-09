import { describe, expect, it } from 'vitest';
import { isToRateActive } from './isToRateActive.ts';
import { toToRateUrl } from './toToRateUrl.ts';

describe('util: isToRateActive', () => {
  it('should be active for plays=to-rate', () => {
    expect(isToRateActive(new URLSearchParams('plays=to-rate'))).toBe(true);
  });

  it('should be inactive without the param or with another value', () => {
    expect(isToRateActive(new URLSearchParams(''))).toBe(false);
    expect(isToRateActive(new URLSearchParams('plays=all'))).toBe(false);
  });
});

describe('util: toToRateUrl', () => {
  const current = new URL('http://localhost/users/me/history?view=week');

  it('should add the param and keep the others', () => {
    expect(toToRateUrl(current, true).search).toBe('?view=week&plays=to-rate');
  });

  it('should remove the param when turned off', () => {
    const active = new URL('http://localhost/x?plays=to-rate&view=week');

    expect(toToRateUrl(active, false).search).toBe('?view=week');
  });

  it('should not mutate the current url', () => {
    toToRateUrl(current, true);

    expect(current.search).toBe('?view=week');
  });
});
