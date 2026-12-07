import type { ListedAllResponse } from '@trakt/api';
import { describe, expect, it } from 'vitest';
import { mapToCleanupReasons } from './mapToCleanupReasons.ts';

type Reasons = ListedAllResponse['cleanup_reasons'];

describe('mapper: mapToCleanupReasons', () => {
  it('should be undefined without reasons', () => {
    expect(mapToCleanupReasons(undefined)).toBeUndefined();
    expect(mapToCleanupReasons(null)).toBeUndefined();
    expect(mapToCleanupReasons([])).toBeUndefined();
  });

  it('should map every reason type', () => {
    const reasons: Reasons = [
      { type: 'age', years: 3 },
      { type: 'rating', source: 'tmdb', rating: 5.4 },
      { type: 'ended', status: 'canceled', seasons: 1 },
      { type: 'runtime', minutes: 20160 },
      { type: 'taste' },
    ];

    expect(mapToCleanupReasons(reasons)).toEqual([
      { type: 'age', years: 3 },
      { type: 'rating', rating: 5.4 },
      { type: 'ended', status: 'canceled', seasons: 1 },
      { type: 'runtime', minutes: 20160 },
      { type: 'taste' },
    ]);
  });

  it('should drop a reason that lacks its fields or is unknown', () => {
    const reasons: Reasons = [
      { type: 'age' },
      { type: 'ended', status: 'returning', seasons: 2 },
      { type: 'something-new' },
      { type: 'taste' },
    ];

    expect(mapToCleanupReasons(reasons)).toEqual([{ type: 'taste' }]);
  });
});
