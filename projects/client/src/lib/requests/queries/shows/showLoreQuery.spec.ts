import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { ShowLoreVipMappedMock } from '$mocks/data/summary/show-lore/mapped/ShowLoreVipMappedMock.ts';
import { ShowLoreVipResponseMock } from '$mocks/data/summary/show-lore/response/ShowLoreVipResponseMock.ts';
import { server } from '$mocks/server.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { showLoreQuery } from './showLoreQuery.ts';

const URL = 'http://localhost/v3/shows/blade-runner-2099/lore';

function query(isVip = true) {
  return createTestBedQuery(
    showLoreQuery({ slug: 'blade-runner-2099', isVip }),
  );
}

describe('showLoreQuery', () => {
  it('should query the lore of a show', async () => {
    server.use(http.get(URL, () => HttpResponse.json(ShowLoreVipResponseMock)));

    const result = await runQuery({
      factory: () => query(),
      mapper: (response) => response?.data,
    });

    expect(result).to.deep.equal(ShowLoreVipMappedMock);
  });

  it('should resolve to nothing for a show without lore', async () => {
    server.use(
      http.get(URL, () =>
        HttpResponse.json({ error: 'show_lore_not_found' }, { status: 404 }),
      ),
    );

    const result = await runQuery({
      factory: () => query(),
      mapper: (response) => response?.data,
      waitFor: (data) => data === null,
    });

    expect(result).toBeNull();
  });

  it('should cache the VIP and the standard shapes apart', () => {
    const vip = showLoreQuery({
      slug: 'blade-runner-2099',
      isVip: true,
    });
    const standard = showLoreQuery({
      slug: 'blade-runner-2099',
      isVip: false,
    });

    expect(vip.queryKey).not.to.deep.equal(standard.queryKey);
  });

  it('should refetch when the VIP status changes', () => {
    const { queryKey } = showLoreQuery({
      slug: 'blade-runner-2099',
      isVip: true,
    });

    expect(queryKey).to.include(InvalidateAction.Vip.Updated);
  });
});
