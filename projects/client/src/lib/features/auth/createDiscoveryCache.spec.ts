import { time } from '$lib/utils/timing/time.ts';
import { describe, expect, it } from 'vitest';
import { createDiscoveryCache } from './createDiscoveryCache.ts';

const AUTHORITY = 'https://auth.trakt.tv';
const METADATA = {
  issuer: AUTHORITY,
  authorization_endpoint: `${AUTHORITY}/oauth/authorize`,
  token_endpoint: `${AUTHORITY}/oauth/token`,
  end_session_endpoint: `${AUTHORITY}/oauth/logout`,
};

function makeStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));

  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

function makeCache({
  store = makeStore(),
  authority = AUTHORITY,
  now = 0,
} = {}) {
  return createDiscoveryCache({ store, authority, now: () => now });
}

describe('createDiscoveryCache', () => {
  it('should return nothing when nothing is cached', () => {
    expect(makeCache().read()).to.equal(null);
  });

  it('should return the cached discovery document', () => {
    const store = makeStore();
    makeCache({ store }).write(METADATA);

    expect(makeCache({ store }).read()).to.deep.equal(METADATA);
  });

  it('should expire the cached document after a day', () => {
    const store = makeStore();
    makeCache({ store }).write(METADATA);

    expect(makeCache({ store, now: time.days(1) }).read()).to.equal(null);
  });

  it('should not share the document across authorities', () => {
    const store = makeStore();
    makeCache({ store }).write(METADATA);

    expect(makeCache({ store, authority: 'https://trakt.tv' }).read()).to.equal(
      null,
    );
  });

  it('should ignore a corrupt entry', () => {
    const store = makeStore({ [`oidc.discovery:${AUTHORITY}`]: '{' });

    expect(makeCache({ store }).read()).to.equal(null);
  });

  it('should ignore an entry without the required endpoints', () => {
    const store = makeStore({
      [`oidc.discovery:${AUTHORITY}`]: JSON.stringify({
        expiresAt: time.days(1),
        metadata: { issuer: AUTHORITY },
      }),
    });

    expect(makeCache({ store }).read()).to.equal(null);
  });
});
