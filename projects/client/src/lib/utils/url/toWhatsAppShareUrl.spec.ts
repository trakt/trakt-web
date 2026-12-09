import { describe, expect, it } from 'vitest';
import { toWhatsAppShareUrl } from './toWhatsAppShareUrl.ts';

describe('util: toWhatsAppShareUrl', () => {
  it('should put the title and link in the message text', () => {
    expect(
      toWhatsAppShareUrl({
        title: 'Dune',
        url: 'https://app.trakt.tv/movies/dune-2021?share=Xk3mPq2Bf9aQ',
      }),
    ).toBe(
      'https://wa.me/?text=Dune%20https%3A%2F%2Fapp.trakt.tv%2Fmovies%2Fdune-2021%3Fshare%3DXk3mPq2Bf9aQ',
    );
  });

  it('should encode characters that would break the query', () => {
    expect(
      toWhatsAppShareUrl({
        title: 'Love & Death #1',
        url: 'https://app.trakt.tv/shows/love-death',
      }),
    ).toBe(
      'https://wa.me/?text=Love%20%26%20Death%20%231%20https%3A%2F%2Fapp.trakt.tv%2Fshows%2Flove-death',
    );
  });
});
