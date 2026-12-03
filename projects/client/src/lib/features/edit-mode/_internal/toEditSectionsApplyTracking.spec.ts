import { describe, expect, it } from 'vitest';
import { toEditSectionsApplyTracking } from './toEditSectionsApplyTracking.ts';

describe('util: toEditSectionsApplyTracking', () => {
  it('should map each change to yes or no', () => {
    expect(
      toEditSectionsApplyTracking({
        page: '/',
        isReordered: true,
        isVisibilityChanged: false,
        isReset: true,
      }),
    ).toEqual({ page: '/', reordered: 'yes', visibility: 'no', reset: 'yes' });
  });

  it('should keep the route template as the page', () => {
    expect(
      toEditSectionsApplyTracking({
        page: '/movies/[slug]',
        isReordered: false,
        isVisibilityChanged: true,
        isReset: false,
      }),
    ).toEqual({
      page: '/movies/[slug]',
      reordered: 'no',
      visibility: 'yes',
      reset: 'no',
    });
  });
});
