import { describe, expect, it } from 'vitest';
import { toTelegramShareUrl } from './toTelegramShareUrl.ts';

describe('util: toTelegramShareUrl', () => {
  it('should pass the link and title as separate params', () => {
    expect(
      toTelegramShareUrl({
        title: 'Dune',
        url: 'https://app.trakt.tv/movies/dune-2021?share=Xk3mPq2Bf9aQ',
      }),
    ).toBe(
      'https://t.me/share/url?url=https%3A%2F%2Fapp.trakt.tv%2Fmovies%2Fdune-2021%3Fshare%3DXk3mPq2Bf9aQ&text=Dune',
    );
  });

  it('should encode characters that would break the query', () => {
    expect(
      toTelegramShareUrl({
        title: 'Love & Death #1',
        url: 'https://app.trakt.tv/shows/love-death',
      }),
    ).toBe(
      'https://t.me/share/url?url=https%3A%2F%2Fapp.trakt.tv%2Fshows%2Flove-death&text=Love+%26+Death+%231',
    );
  });
});
