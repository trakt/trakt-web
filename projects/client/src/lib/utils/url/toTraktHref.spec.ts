import { SEO_ORIGIN } from '$lib/features/seo/seoOrigin.ts';
import { describe, expect, it } from 'vitest';
import { toTraktHref } from './toTraktHref.ts';

describe('util: toTraktHref', () => {
  it.each([
    'https://trakt.tv',
    'https://trakt.tv/movies/heretic-2024?a=1&b=2#cast',
    '/movies/heretic-2024',
    '#section',
    '?page=2',
  ])('should keep %s', (href) => {
    expect(toTraktHref(href)).toBe(href);
  });

  it.each(['https://example.com', '//example.com', 'mailto:support@trakt.tv'])(
    'should drop %s',
    (href) => {
      expect(toTraktHref(href)).toBeNull();
    },
  );

  it.each([
    'https://user@trakt.tv/movies',
    'https://user:pass@trakt.tv/movies',
  ])('should drop %s', (href) => {
    expect(toTraktHref(href)).toBeNull();
  });

  it.each([
    'https://trakt.tv\\@example.com',
    '//trakt.tv/movies',
    '/.//example.com',
    '/\\trakt.tv\\movies',
    ' /movies',
  ])('should render %s as a link that stays on trakt', (href) => {
    const rendered = toTraktHref(href) ?? '';

    expect(new URL(rendered, SEO_ORIGIN).hostname).toMatch(/(^|\.)trakt\.tv$/);
    expect(rendered).not.toContain('\\');
  });
});
