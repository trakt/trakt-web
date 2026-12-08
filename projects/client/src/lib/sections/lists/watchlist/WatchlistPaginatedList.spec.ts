import type { WatchlistedItem } from '$lib/requests/queries/users/watchlistQuery.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { fireEvent, screen } from '@testing-library/svelte';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import WatchlistPaginatedList from './WatchlistPaginatedList.svelte';

const {
  removeTitle,
  dropTitle,
  removeAll,
  restoreAll,
  keepTitle,
  openReview,
  finishReview,
} = vi.hoisted(() => ({
  removeTitle: vi.fn(),
  dropTitle: vi.fn(),
  removeAll: vi.fn(),
  restoreAll: vi.fn(),
  keepTitle: vi.fn(),
  openReview: vi.fn(),
  finishReview: vi.fn(),
}));

vi.mock('./useWatchlistCleanup.ts', () => ({
  useWatchlistCleanup: () => ({
    removeTitle,
    dropTitle,
    removeAll,
    restoreAll,
    keepTitle,
    openReview,
    finishReview,
  }),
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
    dropTitle.mockReset();
    dropTitle.mockResolvedValue(undefined);
    removeAll.mockReset();
    restoreAll.mockReset();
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

  it('should remove every shown title from the bar after confirming', async () => {
    renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'cleanup', sortHow: 'desc' },
    });

    const bar = await screen.findByRole('button', {
      name: 'Remove all 2 titles shown from your watchlist',
    });
    bar.click();

    expect(removeAll).not.toHaveBeenCalled();
    await screen.findByText('Remove all 2 titles shown from your watchlist?');
    (await screen.findByRole('button', { name: /^Remove$/ })).click();

    await vi.waitFor(() => expect(removeAll).toHaveBeenCalledOnce());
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

  it('should review the titles with a reason one at a time', async () => {
    renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'cleanup', sortHow: 'desc' },
    });

    (
      await screen.findByRole('button', {
        name: /^Review the titles shown one by one/,
      })
    ).click();

    const deck = await screen.findByRole('dialog');
    expect(deck.textContent).toContain('1 of 2');
    expect(deck.textContent).toContain(MovieMatrixMappedMock.title);
  });

  it('should drop the card shown and keep the next one', async () => {
    renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'cleanup', sortHow: 'desc' },
    });
    (
      await screen.findByRole('button', {
        name: /^Review the titles shown one by one/,
      })
    ).click();

    (
      await screen.findByRole('button', {
        name: `Drop ${MovieMatrixMappedMock.title} from your watchlist`,
      })
    ).click();
    await vi.waitFor(() => expect(dropTitle).toHaveBeenCalledOnce());
    (
      await screen.findByRole('button', {
        name: `Keep ${ShowSiloMappedMock.title} on your watchlist`,
      })
    ).click();

    expect(dropTitle.mock.calls[0]?.[0]).toMatchObject({
      id: MovieMatrixMappedMock.id,
    });
    expect(await screen.findByText('Dropped 1 title')).toBeDefined();
    expect(dropTitle).toHaveBeenCalledOnce();
  });

  it('should drop and keep with the arrow keys', async () => {
    renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'cleanup', sortHow: 'desc' },
    });
    (
      await screen.findByRole('button', {
        name: /^Review the titles shown one by one/,
      })
    ).click();
    await screen.findByRole('dialog');

    await fireEvent.keyDown(window, { key: 'ArrowLeft' });
    await vi.waitFor(() => expect(dropTitle).toHaveBeenCalledOnce());
    await screen.findByRole('button', {
      name: `Keep ${ShowSiloMappedMock.title} on your watchlist`,
    });
    await fireEvent.keyDown(window, { key: 'ArrowRight' });

    expect(await screen.findByText('Dropped 1 title')).toBeDefined();
    expect(dropTitle).toHaveBeenCalledOnce();
  });

  it('should put every dropped title back from the end screen', async () => {
    restoreAll.mockResolvedValue(undefined);
    renderComponent(WatchlistPaginatedList, {
      props: { type: 'media', sortBy: 'cleanup', sortHow: 'desc' },
    });
    (
      await screen.findByRole('button', {
        name: /^Review the titles shown one by one/,
      })
    ).click();
    (
      await screen.findByRole('button', {
        name: `Drop ${MovieMatrixMappedMock.title} from your watchlist`,
      })
    ).click();
    (
      await screen.findByRole('button', {
        name: `Drop ${ShowSiloMappedMock.title} from your watchlist`,
      })
    ).click();

    (
      await screen.findByRole('button', {
        name: 'Put every dropped title back on your watchlist',
      })
    ).click();

    await vi.waitFor(() => expect(restoreAll).toHaveBeenCalledOnce());
    expect(restoreAll.mock.calls[0]?.[0]).toHaveLength(2);
    expect(await screen.findByText('Put back on your watchlist')).toBeDefined();
  });
});
