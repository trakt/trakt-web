import { describe, expect, it } from 'vitest';
import { toVipHref } from './toVipHref.ts';

describe('util: toVipHref', () => {
  it('should add the page the link was opened from', () => {
    expect(toVipHref({ source: 'navbar', from: '/users/sean' })).toBe(
      '/vip?source=navbar&from=%2Fusers%2Fsean',
    );
  });

  it('should keep the plan next to the return path', () => {
    expect(
      toVipHref({
        source: 'promotion-spring-offer',
        plan: 'two_years',
        from: '/home?mode=show',
      }),
    ).toBe(
      '/vip?plan=two_years&source=promotion-spring-offer&from=%2Fhome%3Fmode%3Dshow',
    );
  });

  it('should leave the link alone when opened from the vip page', () => {
    expect(toVipHref({ source: 'footer', from: '/vip' })).toBe(
      '/vip?source=footer',
    );
  });

  it('should leave the link alone without a return path', () => {
    expect(toVipHref({ source: 'account-settings' })).toBe(
      '/vip?source=account-settings',
    );
  });

  it('should add the return path to a direct link', () => {
    expect(toVipHref({ from: '/settings' })).toBe('/vip?from=%2Fsettings');
  });
});
