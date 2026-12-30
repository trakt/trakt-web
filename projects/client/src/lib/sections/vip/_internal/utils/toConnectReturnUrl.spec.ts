import { describe, expect, it } from 'vitest';
import { toConnectReturnUrl } from './toConnectReturnUrl.ts';

describe('util: toConnectReturnUrl', () => {
  it('should return to the page that finishes the app connection', () => {
    for (const from of [
      'https://auth.trakt.tv/connect/continue',
      'https://trakt.tv/connect/continue',
    ]) {
      expect(toConnectReturnUrl(from)).toBe(from);
    }
  });

  it('should ignore every other address', () => {
    for (const from of [
      'https://evil.example/connect/continue',
      'https://auth.trakt.tv.evil.example/connect/continue',
      'https://auth.trakt.tv/signout',
      'https://auth.trakt.tv/connect/continue?next=https://evil.example',
      'http://auth.trakt.tv/connect/continue',
      'javascript:alert(1)',
      '/connect/continue',
      '',
      null,
    ]) {
      expect(toConnectReturnUrl(from)).toBeNull();
    }
  });
});
