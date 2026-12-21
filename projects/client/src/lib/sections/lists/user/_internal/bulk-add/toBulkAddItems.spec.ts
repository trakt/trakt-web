import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { ListedMoviesMappedMock } from '$mocks/data/lists/mapped/ListedMoviesMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toBulkAddItems } from './toBulkAddItems.ts';

describe('util: toBulkAddItems', () => {
  it('should list a title once when the source repeats it', () => {
    const item = assertDefined(ListedMoviesMappedMock.at(0));

    const items = toBulkAddItems([item, { ...item, id: item.id + 1 }]);

    expect(items).toEqual(toBulkAddItems([item]));
    expect(items).toHaveLength(1);
  });
});
