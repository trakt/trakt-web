import { http, HttpResponse } from 'msw';
import { delightStage } from '$lib/features/delight/delightStage.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowDevsMappedMock } from '$mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { server } from '$mocks/server.ts';
import { captureInvalidations } from '$test/beds/query/captureInvalidations.ts';
import { respondWithMalformedJson } from '$test/beds/request/respondWithMalformedJson.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { waitForEmission } from '$test/readable/waitForEmission.ts';
import { firstValueFrom, type Observable } from 'rxjs';
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import {
  type MarkAsWatchedStoreProps,
  useMarkAsWatched,
} from './useMarkAsWatched.ts';

const removeRatingSpy = vi.fn((_body?: unknown) => Promise.resolve(true));
vi.mock('$lib/requests/sync/removeRatingRequest.ts', () => ({
  removeRatingRequest: (body: unknown) => removeRatingSpy(body),
}));
vi.mock('$lib/requests/sync/removeWatchedRequest.ts', () => ({
  removeWatchedRequest: () => Promise.resolve(true),
}));

function recordEmissions<T>(source: Observable<T>) {
  const values: T[] = [];
  const subscription = source.subscribe((value) => values.push(value));
  onTestFinished(() => subscription.unsubscribe());

  return values;
}

describe('useMarkAsWatched', () => {
  beforeEach(() => {
    setAuthorization(true);
    removeRatingSpy.mockClear();
  });

  const runCommonTests = (
    props: MarkAsWatchedStoreProps,
    invalidation: string,
  ) => {
    it('should NOT be marking as watched when first requested', async () => {
      const { isMarkingAsWatched } = await renderStore(() =>
        useMarkAsWatched(props),
      );

      expect(await firstValueFrom(isMarkingAsWatched)).toBe(false);
    });

    it('should be marking as watched when adding', async () => {
      const { isMarkingAsWatched, markAsWatched } = await renderStore(() =>
        useMarkAsWatched(props),
      );

      markAsWatched();
      expect(await waitForEmission(isMarkingAsWatched, 2)).toBe(true);
    });

    it('should NOT be marking as watched after add request is completed', async () => {
      const { isMarkingAsWatched, markAsWatched } = await renderStore(() =>
        useMarkAsWatched(props),
      );

      await markAsWatched();
      expect(await firstValueFrom(isMarkingAsWatched)).toBe(false);
    });

    it('should be marking as watched when removing', async () => {
      const { isMarkingAsWatched, removeWatched } = await renderStore(() =>
        useMarkAsWatched(props),
      );

      removeWatched();
      expect(await firstValueFrom(isMarkingAsWatched)).toBe(true);
    });

    it('should NOT be marking as watched after remove request is completed', async () => {
      const { isMarkingAsWatched, removeWatched } = await renderStore(() =>
        useMarkAsWatched(props),
      );

      await removeWatched();
      expect(await firstValueFrom(isMarkingAsWatched)).toBe(false);
    });

    it('should call invalidate after marking as watched', async () => {
      const { removeWatched } = await renderStore(() =>
        useMarkAsWatched(props),
      );

      const invalidations = await captureInvalidations(removeWatched);

      expect(invalidations).toContain(invalidation);
    });

    it('should call invalidate after removing watched', async () => {
      const { removeWatched } = await renderStore(() =>
        useMarkAsWatched(props),
      );

      const invalidations = await captureInvalidations(removeWatched);

      expect(invalidations).toContain(invalidation);
    });

    it('should NOT be watched', async () => {
      const { isWatched } = await renderStore(() => useMarkAsWatched(props));

      expect(await waitForEmission(isWatched, 2)).toBe(false);
    });
  };

  describe('media type: movie', () => {
    const props = {
      type: 'movie' as const,
      media: { id: 1, effectiveReleaseDate: new Date() },
    };

    runCommonTests(props, InvalidateAction.MarkAsWatched('movie'));

    it('should know Heretic is watched', async () => {
      const { isWatched } = await renderStore(() =>
        useMarkAsWatched({ ...props, media: MovieHereticMappedMock }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(true);
    });
  });

  describe('pending state', () => {
    it('should show a movie as watched while the add is in flight', async () => {
      const { isWatched, markAsWatched } = await renderStore(() =>
        useMarkAsWatched({
          type: 'movie' as const,
          media: { id: 1, effectiveReleaseDate: new Date('2020-01-01') },
        }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(false);

      const emissions = recordEmissions(isWatched);
      await markAsWatched();

      expect(emissions).toContain(true);
    });

    it('should show an episode as watched while the add is in flight', async () => {
      const { isWatched, markAsWatched } = await renderStore(() =>
        useMarkAsWatched({
          type: 'episode' as const,
          media: {
            id: 2,
            season: 1,
            number: 2,
            effectiveReleaseDate: new Date('2020-01-01'),
          },
          show: ShowSiloMappedMock,
        }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(false);

      const emissions = recordEmissions(isWatched);
      await markAsWatched();

      expect(emissions).toContain(true);
    });

    it('should show a movie as not watched while the remove is in flight', async () => {
      const { isWatched, removeWatched } = await renderStore(() =>
        useMarkAsWatched({
          type: 'movie' as const,
          media: MovieHereticMappedMock,
        }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(true);

      const removal = removeWatched();
      expect(await firstValueFrom(isWatched)).toBe(false);

      await removal;
    });

    it('should show a show as not watched while the remove is in flight', async () => {
      const { isWatched, removeWatched } = await renderStore(() =>
        useMarkAsWatched({ type: 'show' as const, media: ShowDevsMappedMock }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(true);

      const removal = removeWatched();
      expect(await firstValueFrom(isWatched)).toBe(false);

      await removal;
    });

    it('should NOT show a show as watched while the add is in flight', async () => {
      const { isWatched, markAsWatched } = await renderStore(() =>
        useMarkAsWatched({ type: 'show' as const, media: ShowSiloMappedMock }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(false);

      const emissions = recordEmissions(isWatched);
      await markAsWatched();

      expect(emissions).not.toContain(true);
    });

    it('should revert to the real state when the add fails', async () => {
      server.use(respondWithMalformedJson('http://localhost/sync/history'));

      const { isWatched, markAsWatched } = await renderStore(() =>
        useMarkAsWatched({
          type: 'movie' as const,
          media: { id: 1, effectiveReleaseDate: new Date('2020-01-01') },
        }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(false);

      const emissions = recordEmissions(isWatched);
      await expect(markAsWatched()).rejects.toThrow();

      expect(emissions).toContain(true);
      expect(await firstValueFrom(isWatched)).toBe(false);
    });
  });

  describe('orphaned ratings on remove', () => {
    it('should remove the rating when removing the last watch of a rated movie', async () => {
      const { removeWatched } = await renderStore(() =>
        useMarkAsWatched({
          type: 'movie' as const,
          // Heretic (916302): single play in history, carries a rating.
          media: { id: 916302, effectiveReleaseDate: new Date('2020-01-01') },
        }),
      );

      await removeWatched();

      expect(removeRatingSpy).toHaveBeenCalledWith({
        body: { movies: [{ ids: { trakt: 916302 } }] },
      });
    });

    it('should NOT remove a rating for an unrated movie', async () => {
      const { removeWatched } = await renderStore(() =>
        useMarkAsWatched({
          type: 'movie' as const,
          media: { id: 1, effectiveReleaseDate: new Date('2020-01-01') },
        }),
      );

      await removeWatched();

      expect(removeRatingSpy).not.toHaveBeenCalled();
    });

    it('should remove the rating of a rated, watched show (all plays removed)', async () => {
      const { removeWatched } = await renderStore(() =>
        useMarkAsWatched({
          type: 'show' as const,
          // Silo (180770): watched + rated; the main action wipes all plays.
          media: { id: 180770, effectiveReleaseDate: new Date('2020-01-01') },
        }),
      );

      await removeWatched();

      expect(removeRatingSpy).toHaveBeenCalledWith({
        body: { shows: [{ ids: { trakt: 180770 } }] },
      });
    });
  });

  describe('media type: show', () => {
    const props = {
      type: 'show' as const,
      media: { id: 1, effectiveReleaseDate: new Date() },
    };

    runCommonTests(props, InvalidateAction.MarkAsWatched('show'));

    it('should NOT be watched if it is Silo', async () => {
      const { isWatched } = await renderStore(() =>
        useMarkAsWatched({ ...props, media: ShowSiloMappedMock }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(false);
    });

    it('should be watched if it is Devs', async () => {
      const { isWatched } = await renderStore(() =>
        useMarkAsWatched({ ...props, media: ShowDevsMappedMock }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(true);
    });
  });

  describe('media type: episode', () => {
    const props = {
      type: 'episode' as const,
      media: {
        id: 1,
        season: 1,
        number: 1,
        effectiveReleaseDate: new Date(),
      },
      show: { id: 3, title: 'show' },
    };

    runCommonTests(props, InvalidateAction.MarkAsWatched('episode'));

    it('should be watched if it is episode 1 of season 1 of Silo', async () => {
      const { isWatched } = await renderStore(() =>
        useMarkAsWatched({
          ...props,
          media: {
            id: 1,
            season: 1,
            number: 1,
            effectiveReleaseDate: new Date(),
          },
          show: ShowSiloMappedMock,
        }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(true);
    });

    it('should NOT be watched if it is episode 1, 2, 3, 4 & 5 of season 1 of Silo', async () => {
      const { isWatched } = await renderStore(() =>
        useMarkAsWatched({
          ...props,
          media: [
            {
              id: 1,
              season: 1,
              number: 1,
              effectiveReleaseDate: new Date(),
            },
            {
              id: 2,
              season: 1,
              number: 2,
              effectiveReleaseDate: new Date(),
            },
            {
              id: 3,
              season: 1,
              number: 3,
              effectiveReleaseDate: new Date(),
            },
            {
              id: 4,
              season: 1,
              number: 4,
              effectiveReleaseDate: new Date(),
            },
            {
              id: 5,
              season: 1,
              number: 5,
              effectiveReleaseDate: new Date(),
            },
          ],
          show: ShowSiloMappedMock,
        }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(false);
    });

    it('should NOT be watched if it is episode 2 of season 1 of Silo', async () => {
      const { isWatched } = await renderStore(() =>
        useMarkAsWatched({
          ...props,
          media: {
            id: 2,
            season: 1,
            number: 2,
            effectiveReleaseDate: new Date(),
          },
          show: ShowSiloMappedMock,
        }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(false);
    });

    it('should be watched for all episodes of Devs', async () => {
      const { isWatched } = await renderStore(() =>
        useMarkAsWatched({
          ...props,
          media: [
            {
              id: 1,
              season: 1,
              number: 1,
              effectiveReleaseDate: new Date(),
            },
            {
              id: 2,
              season: 1,
              number: 2,
              effectiveReleaseDate: new Date(),
            },
            {
              id: 3,
              season: 1,
              number: 3,
              effectiveReleaseDate: new Date(),
            },
            {
              id: 4,
              season: 1,
              number: 4,
              effectiveReleaseDate: new Date(),
            },
            {
              id: 5,
              season: 1,
              number: 5,
              effectiveReleaseDate: new Date(),
            },
            {
              id: 6,
              season: 1,
              number: 6,
              effectiveReleaseDate: new Date(),
            },
            {
              id: 7,
              season: 1,
              number: 7,
              effectiveReleaseDate: new Date(),
            },
            {
              id: 8,
              season: 1,
              number: 8,
              effectiveReleaseDate: new Date(),
            },
          ],
          show: ShowDevsMappedMock,
        }),
      );

      expect(await waitForEmission(isWatched, 2)).toBe(true);
    });
  });

  describe('celebrating', () => {
    const onWatched = vi.fn();
    beforeEach(() => {
      onWatched.mockReset().mockResolvedValue(undefined);
      delightStage.next({ onWatchlisted: vi.fn(), onWatched });
      onTestFinished(() => delightStage.next(null));
    });

    it('should celebrate when the save succeeds', async () => {
      const { markAsWatched } = await renderStore(() =>
        useMarkAsWatched({ type: 'movie', media: MovieHereticMappedMock }),
      );

      await markAsWatched();

      expect(onWatched).toHaveBeenCalledTimes(1);
    });

    it('should not celebrate when the save is refused by the server', async () => {
      server.use(
        http.post(
          'http://localhost/sync/history',
          () => new HttpResponse(null, { status: 422 }),
        ),
      );
      const { markAsWatched } = await renderStore(() =>
        useMarkAsWatched({ type: 'movie', media: MovieHereticMappedMock }),
      );

      await markAsWatched();

      expect(onWatched).toHaveBeenCalledTimes(0);
    });

    it('should not celebrate when the save is queued offline', async () => {
      server.use(
        http.post('http://localhost/sync/history', () => HttpResponse.error()),
      );
      const { markAsWatched } = await renderStore(() =>
        useMarkAsWatched({ type: 'movie', media: MovieHereticMappedMock }),
      );

      await markAsWatched();

      expect(onWatched).toHaveBeenCalledTimes(0);
    });

    it('should keep the save when the celebration fails', async () => {
      onWatched.mockRejectedValue(new Error('effect failed'));
      const { markAsWatched } = await renderStore(() =>
        useMarkAsWatched({ type: 'movie', media: MovieHereticMappedMock }),
      );

      expect(await markAsWatched()).toBe('executed');
    });
  });
});
