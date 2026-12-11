import { describe, expect, it } from 'vitest';
import { toLoginReturnPath } from './toLoginReturnPath.ts';

describe('util: toLoginReturnPath', () => {
  it('should keep a same-origin path with its search params', () => {
    expect(toLoginReturnPath('/vip?source=navbar')).toBe('/vip?source=navbar');
  });

  it('should keep any signed-in page', () => {
    expect(toLoginReturnPath('/settings')).toBe('/settings');
    expect(toLoginReturnPath('/users/me/lists')).toBe('/users/me/lists');
  });

  it('should normalize dot segments', () => {
    expect(toLoginReturnPath('/settings/../vip')).toBe('/vip');
  });

  it.each([
    ['an absolute url', 'https://evil.example/vip'],
    ['a protocol-relative url', '//evil.example/vip'],
    ['a backslash host', '/\\evil.example/vip'],
    ['a tab before the host', '/\t/evil.example/vip'],
    ['a dot segment before the host', '/..//evil.example/vip'],
    ['a current-dir segment before the host', '/.//evil.example/vip'],
    ['an encoded dot segment before the host', '/%2e%2e//evil.example'],
    ['a parent segment before the host', '/a/..//evil.example'],
    ['a backslash after a dot segment', '/..\\/evil.example'],
    ['a javascript url', 'javascript:alert(1)'],
    ['a relative path', 'vip'],
    ['an empty string', ''],
  ])('should reject %s', (_, value) => {
    expect(toLoginReturnPath(value)).toBeNull();
  });

  it('should reject the landing page and the sign-in callback', () => {
    expect(toLoginReturnPath('/')).toBeNull();
    expect(toLoginReturnPath('/?return_to=/vip')).toBeNull();
    expect(toLoginReturnPath('/callback')).toBeNull();
    expect(toLoginReturnPath('/callback?code=abc')).toBeNull();
    expect(toLoginReturnPath('/callback/streaming')).toBeNull();
  });

  it('should reject non string values', () => {
    expect(toLoginReturnPath(null)).toBeNull();
    expect(toLoginReturnPath(undefined)).toBeNull();
    expect(toLoginReturnPath({ returnTo: '/vip' })).toBeNull();
  });
});
