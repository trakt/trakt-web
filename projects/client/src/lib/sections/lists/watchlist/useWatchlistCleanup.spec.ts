import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { lastActionToast } from '$test/beds/action-toast/lastActionToast.ts';
import { captureInvalidations } from '$test/beds/query/captureInvalidations.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useWatchlistCleanup } from './useWatchlistCleanup.ts';

const { notify } = vi.hoisted(() => ({ notify: vi.fn() }));
vi.mock('$lib/features/action-toast/useActionToast.ts', () => ({
  useActionToast: () => ({ notify, dismiss: vi.fn() }),
}));

const MOVIE = { type: 'movie', id: 1, title: 'Ashen Orbit' } as const;
const SHOW = { type: 'show', id: 2, title: 'Neon Harvest' } as const;

describe('useWatchlistCleanup', () => {
  beforeEach(() => {
    setAuthorization(true);
    notify.mockReset();
  });

  it('should offer an undo that lasts five seconds after removing one title', async () => {
    const { removeTitle } = await renderStore(() => useWatchlistCleanup());

    await removeTitle(MOVIE);

    expect(notify).toHaveBeenCalledOnce();
    expect(notify.mock.calls[0]?.[0]).toMatchObject({
      message: 'Removed <b>Ashen Orbit</b>',
      durationMs: 5000,
      action: { text: 'Undo' },
    });
  });

  it('should show one toast for removing every shown title', async () => {
    const { removeAll } = await renderStore(() => useWatchlistCleanup());

    await removeAll([MOVIE, SHOW]);

    expect(notify).toHaveBeenCalledOnce();
    expect(notify.mock.calls[0]?.[0].message).toBe('Removed 2 titles');
  });

  it('should invalidate both watchlists after removing', async () => {
    const { removeAll } = await renderStore(() => useWatchlistCleanup());

    const invalidations = await captureInvalidations(() =>
      removeAll([MOVIE, SHOW]),
    );

    expect(invalidations).toContain(InvalidateAction.Watchlisted('movie'));
    expect(invalidations).toContain(InvalidateAction.Watchlisted('show'));
  });

  it('should remove every title in one request', async () => {
    const { removeAll } = await renderStore(() => useWatchlistCleanup());

    const requests = await captureRequests(() => removeAll([MOVIE, SHOW]));

    expect(requests).toEqual(['POST /sync/watchlist/remove']);
  });

  it('should add the titles back in one request when the toast action runs', async () => {
    const { removeAll } = await renderStore(() => useWatchlistCleanup());
    await removeAll([MOVIE, SHOW]);

    const onAction = lastActionToast(notify)?.action?.onAction;
    const requests = await captureRequests(async () => onAction?.());

    expect(requests).toEqual(['POST /sync/watchlist']);
  });

  it('should add every title back in one request without a toast', async () => {
    const { restoreAll } = await renderStore(() => useWatchlistCleanup());

    const requests = await captureRequests(() => restoreAll([MOVIE, SHOW]));

    expect(requests).toEqual(['POST /sync/watchlist']);
    expect(notify).not.toHaveBeenCalled();
  });

  it('should drop one title without a toast', async () => {
    const { dropTitle } = await renderStore(() => useWatchlistCleanup());

    const requests = await captureRequests(() => dropTitle(MOVIE));

    expect(requests).toEqual(['POST /sync/watchlist/remove']);
    expect(notify).not.toHaveBeenCalled();
  });

  it('should do nothing for an empty list', async () => {
    const { removeAll } = await renderStore(() => useWatchlistCleanup());

    const requests = await captureRequests(() => removeAll([]));

    expect(requests).toEqual([]);
    expect(notify).not.toHaveBeenCalled();
  });
});
