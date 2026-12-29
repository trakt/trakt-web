import { FEATURE_FLAG_LOCAL_STORAGE_KEY } from '$lib/features/feature-flag/FeatureFlagLocalStorageKey.ts';
import { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import { clone } from '$lib/utils/object/clone.ts';
import { deepAssign } from '$lib/utils/object/deepAssign.ts';
import { RecommendedMoviesMappedMock } from '$mocks/data/recommendations/mapped/RecommendedMoviesMappedMock.ts';
import { ExtendedUsersResponseMock } from '$mocks/data/users/response/ExtendedUserSettingsResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { waitFor } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useRecommendedRow } from './useRecommendedRow.ts';

const locale = vi.hoisted(() => ({ current: 'en' }));

vi.mock('$lib/features/i18n/index.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('$lib/features/i18n/index.ts')>()),
  languageTag: () => locale.current,
}));

const recommendedKeys = RecommendedMoviesMappedMock.map(({ key }) => key);

function mockAccount({ vip }: { vip: boolean }) {
  const user = deepAssign(clone(ExtendedUsersResponseMock), {
    user: { vip, vip_ep: vip, director: false },
  });

  server.use(
    http.get('http://localhost/users/settings', () => HttpResponse.json(user)),
  );
}

async function renderShownKeys(
  props: Partial<Parameters<typeof useRecommendedRow>[0]> = {},
) {
  const { list } = await renderStore(() =>
    useRecommendedRow({ type: 'movie', limit: 10, ...props }),
  );
  const shown: string[][] = [];
  list.subscribe((entries) => shown.push(entries.map(({ key }) => key)));
  await waitFor(() =>
    expect(shown.at(-1)).toEqual(expect.arrayContaining(recommendedKeys)),
  );
  await new Promise((resolve) => setTimeout(resolve, 50));

  return shown;
}

describe('store: useRecommendedRow', () => {
  beforeEach(() => {
    setAuthorization(true);
    localStorage.setItem(
      FEATURE_FLAG_LOCAL_STORAGE_KEY,
      JSON.stringify({ [FeatureFlag.FollowCastCrew]: true }),
    );
  });

  afterEach(() => {
    locale.current = 'en';
    localStorage.clear();
  });

  it.each(['en', 'fr'])(
    'should have a list as soon as it is read in %s',
    async (language) => {
      locale.current = language;
      mockAccount({ vip: true });
      const { list } = await renderStore(() =>
        useRecommendedRow({ type: 'movie', limit: 10 }),
      );

      const lists: unknown[] = [];
      list.subscribe((entries) => lists.push(entries)).unsubscribe();

      expect(lists).toHaveLength(1);
    },
  );

  it('should start with the follow card for VIPs', async () => {
    mockAccount({ vip: true });

    const shown = await renderShownKeys();

    expect(shown.at(-1)).toEqual(['follow-cast-crew', ...recommendedKeys]);
  });

  it('should not show the card alone while titles load', async () => {
    mockAccount({ vip: true });

    expect(await renderShownKeys()).not.toContainEqual(['follow-cast-crew']);
  });

  it('should not add the follow card for free users', async () => {
    mockAccount({ vip: false });

    expect((await renderShownKeys()).at(-1)).toEqual(recommendedKeys);
  });

  it('should not add the follow card while a filter is on', async () => {
    mockAccount({ vip: true });

    const shown = await renderShownKeys({ filter: { genres: 'drama' } });

    expect(shown.at(-1)).toEqual(recommendedKeys);
  });

  it('should leave an empty list to the empty state', async () => {
    mockAccount({ vip: true });
    server.use(
      http.get('http://localhost/movies/recommendations', () =>
        HttpResponse.json([]),
      ),
    );
    const { list, isLoading } = await renderStore(() =>
      useRecommendedRow({ type: 'movie', limit: 10 }),
    );
    const lists: unknown[][] = [];
    const loading: boolean[] = [];
    list.subscribe((entries) => lists.push(entries));
    isLoading.subscribe((value) => loading.push(value));

    await waitFor(() => expect(loading.at(-1)).toBe(false));
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(lists.at(-1)).toEqual([]);
  });
});
