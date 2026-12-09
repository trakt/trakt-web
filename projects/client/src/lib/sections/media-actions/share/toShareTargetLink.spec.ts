import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { describe, expect, it } from 'vitest';
import { toShareTargetLink } from './toShareTargetLink.ts';

describe('util: toShareTargetLink', () => {
  it('should link a movie to its page with its share card', () => {
    expect(
      toShareTargetLink({ type: 'movie', slug: 'dune-part-two-2024' }),
    ).toEqual({
      url: '/movies/dune-part-two-2024',
      image: UrlBuilder.api
        .shareableImage('movie', 'dune-part-two-2024')
        .openGraph(),
    });
  });

  it('should link a show to its page with its share card', () => {
    expect(toShareTargetLink({ type: 'show', slug: 'severance' })).toEqual({
      url: '/shows/severance',
      image: UrlBuilder.api.shareableImage('show', 'severance').openGraph(),
    });
  });

  it('should open the season drawer for a season', () => {
    expect(
      toShareTargetLink({ type: 'season', showSlug: 'severance', season: 2 }),
    ).toEqual({ url: UrlBuilder.seasonDrawer('severance', 2) });
  });

  it('should link an episode to its page', () => {
    expect(
      toShareTargetLink({
        type: 'episode',
        showSlug: 'severance',
        season: 2,
        episode: 3,
      }),
    ).toEqual({ url: '/shows/severance/seasons/2/episodes/3' });
  });
});
