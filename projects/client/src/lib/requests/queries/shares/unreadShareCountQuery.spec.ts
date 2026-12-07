import { server } from '$mocks/server.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { unreadShareCountQuery } from './unreadShareCountQuery.ts';

describe('unreadShareCountQuery', () => {
  it('should read the number of unopened shares', async () => {
    const result = await runQuery({
      factory: () => createTestBedQuery(unreadShareCountQuery()),
      waitFor: (query) => query.data != null,
    });

    expect(result.data).to.equal(2);
  });

  it('should count nothing when there is nothing unopened', async () => {
    server.use(
      http.get('http://localhost/v3/shares/unread-count', () =>
        HttpResponse.json({ count: 0 }),
      ),
    );

    const result = await runQuery({
      factory: () => createTestBedQuery(unreadShareCountQuery()),
      waitFor: (query) => query.data != null,
    });

    expect(result.data).to.equal(0);
  });
});
