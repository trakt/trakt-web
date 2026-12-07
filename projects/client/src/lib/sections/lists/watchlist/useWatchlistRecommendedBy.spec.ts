import type { WatchlistedItem } from '$lib/requests/queries/users/watchlistQuery.ts';
import { RecommendedByItemsMappedMock } from '$mocks/data/shares/mapped/RecommendedByItemsMappedMock.ts';
import { server } from '$mocks/server.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { http, HttpResponse } from 'msw';
import { BehaviorSubject } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useWatchlistRecommendedBy } from './useWatchlistRecommendedBy.ts';

const ITEMS_URL = 'http://localhost/v3/shares/recommended';

function toItem(type: 'movie' | 'show' | 'episode', id: number) {
  return { type, entry: { id } } as unknown as WatchlistedItem;
}

type BatchBody = { items: { type: string; id: number }[] };

function captureBodies() {
  const bodies: BatchBody[] = [];
  server.use(
    http.post<never, BatchBody>(ITEMS_URL, async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json({ items: [] });
    }),
  );
  return bodies;
}

describe('store: useWatchlistRecommendedBy', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should look the sharers up by type and id', async () => {
    const result = await runQuery({
      factory: () =>
        useWatchlistRecommendedBy({
          items: valueObservable([toItem('movie', 1), toItem('show', 2)]),
          isEnabled: valueObservable(true),
        }),
      waitFor: (lookup) => lookup.size > 0,
    });

    expect(result.get('movie:1')).to.deep.equal(
      RecommendedByItemsMappedMock[0],
    );
    expect(result.get('show:2')).to.deep.equal(RecommendedByItemsMappedMock[1]);
    expect(result.has('show:1')).to.equal(false);
  });

  it('should send one request for a page of movies and shows', async () => {
    const bodies = captureBodies();

    await runQuery({
      factory: () =>
        useWatchlistRecommendedBy({
          items: valueObservable([
            toItem('movie', 1),
            toItem('episode', 5),
            toItem('show', 2),
          ]),
          isEnabled: valueObservable(true),
        }),
      waitFor: () => true,
    });

    await vi.waitFor(() => expect(bodies).to.have.length(1));
    expect(bodies[0]?.items).to.deep.equal([
      { type: 'movie', id: 1 },
      { type: 'show', id: 2 },
    ]);
  });

  it('should split more than 100 items into several requests', async () => {
    const bodies = captureBodies();
    const items = Array.from({ length: 150 }, (_, index) =>
      toItem('movie', index + 1),
    );

    await runQuery({
      factory: () =>
        useWatchlistRecommendedBy({
          items: valueObservable(items),
          isEnabled: valueObservable(true),
        }),
      waitFor: () => true,
    });

    await vi.waitFor(() => expect(bodies).to.have.length(2));
    expect(bodies.map((body) => body.items.length)).to.have.members([100, 50]);
  });

  it('should only request items added by a later page', async () => {
    const bodies = captureBodies();
    const items = new BehaviorSubject([toItem('movie', 1)]);

    await runQuery({
      factory: () =>
        useWatchlistRecommendedBy({
          items,
          isEnabled: valueObservable(true),
        }),
      waitFor: () => true,
    });
    await vi.waitFor(() => expect(bodies).to.have.length(1));

    items.next([toItem('movie', 1), toItem('show', 2)]);

    await vi.waitFor(() => expect(bodies).to.have.length(2));
    expect(bodies[1]?.items).to.deep.equal([{ type: 'show', id: 2 }]);
  });

  it('should keep earlier sharers when a later page loads', async () => {
    const items = new BehaviorSubject([toItem('movie', 1)]);
    const lookups: ReadonlyMap<string, unknown>[] = [];

    await runQuery({
      factory: () => {
        const lookup = useWatchlistRecommendedBy({
          items,
          isEnabled: valueObservable(true),
        });
        lookup.subscribe((value) => lookups.push(value));
        return lookup;
      },
      waitFor: (lookup) => lookup.size > 0,
    });

    const bodies = captureBodies();
    items.next([toItem('movie', 1), toItem('show', 3)]);

    await vi.waitFor(() => expect(bodies).to.have.length(1));
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(lookups.slice(1).every((lookup) => lookup.has('movie:1'))).to.equal(
      true,
    );
  });

  it('should not request anything when disabled', async () => {
    const bodies = captureBodies();

    const result = await runQuery({
      factory: () =>
        useWatchlistRecommendedBy({
          items: valueObservable([toItem('movie', 1)]),
          isEnabled: valueObservable(false),
        }),
      waitFor: () => true,
    });

    expect(result.size).to.equal(0);
    expect(bodies).to.have.length(0);
  });

  it('should not request anything without movies or shows', async () => {
    const bodies = captureBodies();

    const result = await runQuery({
      factory: () =>
        useWatchlistRecommendedBy({
          items: valueObservable([toItem('episode', 9)]),
          isEnabled: valueObservable(true),
        }),
      waitFor: () => true,
    });

    expect(result.size).to.equal(0);
    expect(bodies).to.have.length(0);
  });
});
