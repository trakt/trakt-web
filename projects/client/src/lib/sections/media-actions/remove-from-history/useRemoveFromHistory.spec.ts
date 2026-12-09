import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MovieActivityHistoryResponseMock } from '$mocks/data/users/response/MovieActivityHistoryResponseMock.ts';
import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import {
  useRemoveFromHistory,
  type UseRemoveFromHistoryProps,
} from '$lib/sections/media-actions/remove-from-history/useRemoveFromHistory.ts';
import { captureInvalidations } from '$test/beds/query/captureInvalidations.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { firstValueFrom } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const removeRatingSpy = vi.fn((_body?: unknown) => Promise.resolve(true));
vi.mock('$lib/requests/sync/removeRatingRequest.ts', () => ({
  removeRatingRequest: (body: unknown) => removeRatingSpy(body),
}));
const removeWatchedSpy = vi.fn((_body?: unknown) => Promise.resolve(true));
vi.mock('$lib/requests/sync/removeWatchedRequest.ts', () => ({
  removeWatchedRequest: (body: unknown) => removeWatchedSpy(body),
}));

describe('useRemoveFromHistory', () => {
  beforeEach(() => {
    setAuthorization(true);
    removeRatingSpy.mockClear();
    removeWatchedSpy.mockClear();
  });

  const runCommonTests = (
    props: UseRemoveFromHistoryProps,
    invalidation: string,
  ) => {
    it('should NOT be removing when first requested', async () => {
      const { isRemoving } = await renderStore(() =>
        useRemoveFromHistory(props),
      );

      expect(await firstValueFrom(isRemoving)).toBe(false);
    });

    it('should be marking as removing when removing', async () => {
      const { isRemoving, removeFromHistory } = await renderStore(() =>
        useRemoveFromHistory(props),
      );

      removeFromHistory();
      expect(await firstValueFrom(isRemoving)).toBe(true);
    });

    it('should call invalidate after removing', async () => {
      const { removeFromHistory } = await renderStore(() =>
        useRemoveFromHistory(props),
      );

      const invalidations = await captureInvalidations(removeFromHistory);

      expect(invalidations).toContain(invalidation);
    });
  };

  describe('media type: movie', () => {
    const props = {
      type: 'movie' as const,
      id: 1,
      movie: { id: 1 },
    };

    runCommonTests(props, InvalidateAction.MarkAsWatched('movie'));

    it('should remove the orphaned rating when removing the last watch', async () => {
      const { removeFromHistory } = await renderStore(() =>
        useRemoveFromHistory({
          type: 'movie' as const,
          id: 42,
          // Heretic (916302): single play in history, carries a rating.
          movie: { id: 916302 },
        }),
      );

      await removeFromHistory();

      expect(removeRatingSpy).toHaveBeenCalledWith({
        body: { movies: [{ ids: { trakt: 916302 } }] },
      });
    });

    it('should NOT remove a rating for an unrated movie', async () => {
      const { removeFromHistory } = await renderStore(() =>
        useRemoveFromHistory(props),
      );

      await removeFromHistory();

      expect(removeRatingSpy).not.toHaveBeenCalled();
    });

    it('should keep the rating when other plays remain', async () => {
      server.use(
        http.get('http://localhost/users/me/history/movies*', () =>
          HttpResponse.json([
            ...MovieActivityHistoryResponseMock,
            { ...MovieActivityHistoryResponseMock.at(0), id: 2 },
          ]),
        ),
      );

      const { removeFromHistory } = await renderStore(() =>
        useRemoveFromHistory({
          type: 'movie' as const,
          id: 42,
          movie: { id: 916302 },
        }),
      );

      await removeFromHistory();

      expect(removeRatingSpy).not.toHaveBeenCalled();
    });

    it('should remove the rating of a media whose plays are all removed together', async () => {
      server.use(
        http.get('http://localhost/users/me/history/movies*', () =>
          HttpResponse.json(MovieActivityHistoryResponseMock),
        ),
      );

      const { removeFromHistory } = await renderStore(() =>
        useRemoveFromHistory({
          type: 'movie' as const,
          id: 42,
          movie: { id: 916302 },
          targets: [
            { id: 42, traktId: 916302 },
            { id: 43, traktId: 916302 },
          ],
        }),
      );

      await removeFromHistory();

      expect(removeWatchedSpy).toHaveBeenCalledWith({
        body: { ids: [42, 43] },
      });
      expect(removeRatingSpy).toHaveBeenCalledWith({
        body: { movies: [{ ids: { trakt: 916302 } }] },
      });
    });

    it('should keep the rating when plays remain after a bulk removal', async () => {
      server.use(
        http.get('http://localhost/users/me/history/movies*', () =>
          HttpResponse.json(
            [1, 2, 3].map((id) => ({
              ...MovieActivityHistoryResponseMock.at(0),
              id,
            })),
          ),
        ),
      );

      const { removeFromHistory } = await renderStore(() =>
        useRemoveFromHistory({
          type: 'movie' as const,
          id: 42,
          movie: { id: 916302 },
          targets: [
            { id: 42, traktId: 916302 },
            { id: 43, traktId: 916302 },
          ],
        }),
      );

      await removeFromHistory();

      expect(removeRatingSpy).not.toHaveBeenCalled();
    });

    it('should still remove the play when the plays lookup fails', async () => {
      server.use(
        http.get('http://localhost/users/me/history/movies*', () =>
          HttpResponse.error(),
        ),
      );

      const { removeFromHistory } = await renderStore(() =>
        useRemoveFromHistory({
          type: 'movie' as const,
          id: 42,
          movie: { id: 916302 },
        }),
      );

      await expect(removeFromHistory()).resolves.toBeUndefined();
      expect(removeWatchedSpy).toHaveBeenCalled();
      expect(removeRatingSpy).not.toHaveBeenCalled();
    });
  });

  describe('media type: episode', () => {
    const props = {
      type: 'episode' as const,
      id: 1,
      episode: { id: 1 },
      show: { id: 1 },
    };

    runCommonTests(props, InvalidateAction.MarkAsWatched('episode'));

    it('should remove every history id in one request when given several', async () => {
      const { removeFromHistory } = await renderStore(() =>
        useRemoveFromHistory({
          ...props,
          targets: [
            { id: 1, traktId: 1 },
            { id: 2, traktId: 2 },
            { id: 3, traktId: 3 },
          ],
        }),
      );

      await removeFromHistory();

      expect(removeWatchedSpy).toHaveBeenCalledTimes(1);
      expect(removeWatchedSpy).toHaveBeenCalledWith({
        body: { ids: [1, 2, 3] },
      });
    });
  });
});
