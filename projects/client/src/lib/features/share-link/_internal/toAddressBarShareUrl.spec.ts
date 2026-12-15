import { describe, expect, it } from 'vitest';
import { toAddressBarShareUrl } from './toAddressBarShareUrl.ts';

const shareCode = 'Xk3mPq2Bf9aQ';

describe('util: toAddressBarShareUrl', () => {
  it('should stamp the share code and the address bar marker', () => {
    const url = new URL('https://app.trakt.tv/movies/the-matrix-1999?tab=cast');

    expect(toAddressBarShareUrl({ url, shareCode })?.toString()).toBe(
      'https://app.trakt.tv/movies/the-matrix-1999?tab=cast&share=Xk3mPq2Bf9aQ&via=url',
    );
  });

  it('should replace a share code from someone else', () => {
    const url = new URL('https://app.trakt.tv/shows/silo?share=Abc123Def456');

    expect(toAddressBarShareUrl({ url, shareCode })?.toString()).toBe(
      'https://app.trakt.tv/shows/silo?share=Xk3mPq2Bf9aQ&via=url',
    );
  });

  it('should skip a url that is already stamped', () => {
    const url = new URL(
      'https://app.trakt.tv/shows/silo?share=Xk3mPq2Bf9aQ&via=url',
    );

    expect(toAddressBarShareUrl({ url, shareCode })).toBeNull();
  });

  it('should skip when there is no share code', () => {
    const url = new URL('https://app.trakt.tv/shows/silo');

    expect(toAddressBarShareUrl({ url, shareCode: null })).toBeNull();
  });
});
