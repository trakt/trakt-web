import { afterEach, describe, expect, it } from 'vitest';
import { oidcUserStoreKey } from './oidcUserStoreKey.ts';
import { readAccountId } from './readAccountId.ts';
import { resolveOidcAuthority } from './resolveOidcAuthority.ts';

const STORE_KEY = oidcUserStoreKey({
  authority: resolveOidcAuthority(),
  clientId: TRAKT_CLIENT_ID,
});

describe('util: readAccountId', () => {
  afterEach(() => localStorage.clear());

  it('should return the id of the signed-in account', () => {
    localStorage.setItem(
      STORE_KEY,
      JSON.stringify({ profile: { sub: 'harry' } }),
    );

    expect(readAccountId()).toBe('harry');
  });

  it.each([null, '{', '{}', '{"profile":{}}'])(
    'should return null for %s',
    (stored) => {
      if (stored !== null) localStorage.setItem(STORE_KEY, stored);

      expect(readAccountId()).toBeNull();
    },
  );
});
