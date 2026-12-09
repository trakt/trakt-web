import { describe, expect, it } from 'vitest';
import { buildExpandedCreditsUrl } from './buildExpandedCreditsUrl.ts';

describe('util: buildExpandedCreditsUrl', () => {
  it('should open the expanded credits of the given type', () => {
    expect(
      buildExpandedCreditsUrl({ slug: 'keanu-reeves', type: 'show' }),
    ).to.equal('/people/keanu-reeves?credits=show&credits_all=1');
  });

  it('should carry the department over to both credit types', () => {
    expect(
      buildExpandedCreditsUrl({
        slug: 'keanu-reeves',
        type: 'movie',
        position: 'directing',
      }),
    ).to.equal(
      '/people/keanu-reeves?credits=movie&credits_all=1&movies=directing&shows=directing',
    );
  });

  it('should keep the other params', () => {
    const url = buildExpandedCreditsUrl({
      slug: 'keanu-reeves',
      type: 'movie',
      params: new URLSearchParams('mode=movie&movies=writing'),
    });

    expect(url).to.equal(
      '/people/keanu-reeves?mode=movie&credits=movie&credits_all=1',
    );
  });
});
