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
import { useComingSoonRow } from './useComingSoonRow.ts';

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
    http.get('http://localhost/users/me/following/people/titles', () =>
      HttpResponse.json([]),
    ),
  );
}

async function renderShownKeys(
  props: Partial<Parameters<typeof useComingSoonRow>[0]> = {},
) {
  const { list } = await renderStore(() =>
    useComingSoonRow({ type: 'movie', limit: 10, ...props }),
  );
  const shown: string[][] = [];
  list.subscribe((entries) => shown.push(entries.map(({ key }) => key)));
  await waitFor(() =>
    expect(shown.at(-1)).toEqual(expect.arrayContaining(recommendedKeys)),
  );
  await new Promise((resolve) => setTimeout(resolve, 50));

  return shown;
}

describe('store: useComingSoonRow', () => {
  beforeEach(() => {
    setAuthorization(true);
    localStorage.setItem(
      FEATURE_FLAG_LOCAL_STORAGE_KEY,
      JSON.stringify({ [FeatureFlag.FollowCastCrew]: true }),
    );
  });

  afterEach(() => {
    locale.current = 'en';
    localStorage.removeItem(FEATURE_FLAG_LOCAL_STORAGE_KEY);
  });

  it.each(['en', 'fr'])(
    'should have a list as soon as it is read in %s',
    async (language) => {
      locale.current = language;
      mockAccount({ vip: true });
      const { list } = await renderStore(() =>
        useComingSoonRow({ type: 'movie', limit: 10 }),
      );

      const lists: unknown[] = [];
      list.subscribe((entries) => lists.push(entries)).unsubscribe();

      expect(lists).toHaveLength(1);
    },
  );

  it('should add the follow card for VIPs', async () => {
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
});
