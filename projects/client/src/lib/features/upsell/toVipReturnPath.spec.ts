import { describe, expect, it } from 'vitest';
import { toVipReturnPath } from './toVipReturnPath.ts';

describe('util: toVipReturnPath', () => {
  it('should keep a page path with its query', () => {
    expect(toVipReturnPath('/users/sean/mir/2026/11?tab=stats')).toBe(
      '/users/sean/mir/2026/11?tab=stats',
    );
  });

  it('should ignore the vip pages themselves', () => {
    expect(toVipReturnPath('/vip')).toBeNull();
    expect(toVipReturnPath('/vip?source=navbar')).toBeNull();
    expect(toVipReturnPath('/vip/renew')).toBeNull();
  });

  it('should keep a page that only starts with vip', () => {
    expect(toVipReturnPath('/vipers')).toBe('/vipers');
  });

  it('should ignore other origins and non paths', () => {
    expect(toVipReturnPath('https://evil.example/')).toBeNull();
    expect(toVipReturnPath('//evil.example/')).toBeNull();
    expect(toVipReturnPath(null)).toBeNull();
  });
});
