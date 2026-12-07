import type { WatchlistedItem } from '$lib/requests/queries/users/watchlistQuery.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen } from '@testing-library/svelte';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import WatchlistPaginatedList from './WatchlistPaginatedList.svelte';

const { removeTitle, removeAll } = vi.hoisted(() => ({
  removeTitle: vi.fn(),
  removeAll: vi.fn(),
}));

vi.mock('./useWatchlistCleanup.ts', () => ({
  useWatchlistCleanup: () => ({ removeTitle, removeAll }),
}));

const ITEMS = [
  {
    id: 1,
    key: 'movie-1',
    type: 'movie',
    entry: MovieMatrixMappedMock,
    cleanupReasons: [{ type: 'taste' }],
  },
  {
    id: 2,
    key: 'show-2',
    type: 'show',
    entry: ShowSiloMappedMock,
    cleanupReasons: [{ type: 'taste' }],
  },
  {
    id: 3,
    key: 'movie-3',
    type: 'movie',
    entry: MovieMatrixMappedMock,
  },
] as unknown as WatchlistedItem[];

vi.mock('./useWatchList.ts', () => ({
  useWatchList: () => ({
    list: of(ITEMS),
    isLoading: of(false),
    hasNextPage: of(false),
    fetchNextPage: vi.fn(),
  }),
}));

describe('component: WatchlistPaginatedList', () => {
  beforeEach(() => {
    setAuthorization(true);
    removeTitle.mockReset();
    removeAll.mockReset();
  });

  it('should remove the title of the row whose button was pressed', async () => {
    renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'cleanup', sortHow: 'desc' },
    });

    const second = await screen.findByRole('button', {
      name: `Remove ${ShowSiloMappedMock.title} from your watchlist`,
    });
    second.click();

    expect(removeTitle).toHaveBeenCalledOnce();
    expect(removeTitle.mock.calls[0]?.[0]).toMatchObject({
      type: 'show',
      id: ShowSiloMappedMock.id,
      title: ShowSiloMappedMock.title,
    });
  });

  it('should remove every shown title from the bar', async () => {
    renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'cleanup', sortHow: 'desc' },
    });

    const bar = await screen.findByRole('button', {
      name: 'Remove all 2 titles shown from your watchlist',
    });
    bar.click();

    expect(removeAll).toHaveBeenCalledOnce();
    expect(removeAll.mock.calls[0]?.[0]).toHaveLength(2);
  });

  it('should not offer removal on titles without reasons', async () => {
    renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'cleanup', sortHow: 'desc' },
    });

    await screen.findAllByRole('listitem');

    expect(
      screen.queryAllByRole('button', {
        name: `Remove ${MovieMatrixMappedMock.title} from your watchlist`,
      }),
    ).toHaveLength(1);
  });

  it('should swap the menu for the remove button on titles with reasons', async () => {
    renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'cleanup', sortHow: 'desc' },
    });

    await screen.findAllByRole('listitem');

    expect(
      screen.queryAllByRole('button', { name: /^Pop up menu for/ }),
    ).toHaveLength(1);
    expect(
      screen.getAllByRole('button', {
        name: `Remove ${MovieMatrixMappedMock.title} from your watchlist`,
      }),
    ).toHaveLength(1);
    expect(
      screen.getAllByRole('button', {
        name: `Remove ${ShowSiloMappedMock.title} from your watchlist`,
      }),
    ).toHaveLength(1);
  });

  it('should show the reasons in place of the rating on titles with reasons', async () => {
    const { container } = renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'cleanup', sortHow: 'desc' },
    });

    await screen.findAllByRole('listitem');

    expect(screen.getAllByText('Not your usual taste')).toHaveLength(2);
    expect(
      container.querySelectorAll('.trakt-summary-card-rating'),
    ).toHaveLength(1);
  });

  it('should keep the rating on other sorts', async () => {
    const { container } = renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'added', sortHow: 'desc' },
    });

    await screen.findAllByRole('listitem');

    expect(screen.queryByText('Not your usual taste')).toBeNull();
    expect(
      container.querySelectorAll('.trakt-summary-card-rating'),
    ).toHaveLength(3);
  });

  it('should not offer removal on other sorts', async () => {
    renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'added', sortHow: 'desc' },
    });

    await screen.findAllByRole('listitem');

    expect(
      screen.queryByRole('button', { name: /from your watchlist/ }),
    ).toBeNull();
  });
});
