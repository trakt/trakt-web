import { userMatchQuery } from '$lib/requests/queries/users/userMatchQuery.ts';
import { describe, expect, it } from 'vitest';
import { isOptionalQuery } from './isOptionalQuery.ts';

describe('util: isOptionalQuery', () => {
  it('should keep the page when a taste match fails', () => {
    const { queryKey } = userMatchQuery({ slug: 'harry', mode: 'media' });

    expect(isOptionalQuery(String(queryKey.at(0)))).toBe(true);
  });

  it('should leave every other failure to the error page', () => {
    expect(isOptionalQuery('shareInbox')).toBe(false);
    expect(isOptionalQuery(undefined)).toBe(false);
  });
});
