import { describe, expect, it } from 'vitest';
import { resolveYirOwnerCredential } from './resolveYirOwnerCredential.ts';

describe('util: resolveYirOwnerCredential', () => {
  it('should prefer the slurm token from the url', () => {
    expect(
      resolveYirOwnerCredential({
        searchParams: new URLSearchParams('slurm=secret'),
        token: 'session',
      }),
    ).to.deep.equal({ slurm: 'secret' });
  });

  it('should fall back to the session token', () => {
    expect(
      resolveYirOwnerCredential({
        searchParams: new URLSearchParams(),
        token: 'session',
      }),
    ).to.deep.equal({ token: 'session' });
  });

  it('should return null without any credential', () => {
    expect(
      resolveYirOwnerCredential({
        searchParams: new URLSearchParams('slurm='),
        token: null,
      }),
    ).to.equal(null);
  });
});
