import { describe, expect, it } from 'vitest';
import { createBreadcrumbLd } from './createBreadcrumbLd.ts';

describe('util: createBreadcrumbLd', () => {
  it('should list the breadcrumbs in order with absolute urls', () => {
    const breadcrumbLd = createBreadcrumbLd([
      { name: 'Silo', path: '/shows/silo' },
      { name: 'Freedom Day', path: '/shows/silo/seasons/1/episodes/1' },
    ]);

    expect(JSON.parse(breadcrumbLd)).to.deep.equal({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Silo',
          item: 'https://app.trakt.tv/shows/silo',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Freedom Day',
          item: 'https://app.trakt.tv/shows/silo/seasons/1/episodes/1',
        },
      ],
    });
  });
});
