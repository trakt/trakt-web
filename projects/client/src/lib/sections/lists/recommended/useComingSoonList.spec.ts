import { FEATURE_FLAG_LOCAL_STORAGE_KEY } from '$lib/features/feature-flag/FeatureFlagLocalStorageKey.ts';
import { FeatureFlag } from '$lib/features/feature-flag/models/FeatureFlag.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { clone } from '$lib/utils/object/clone.ts';
import { deepAssign } from '$lib/utils/object/deepAssign.ts';
import { PersonGrantResponseMock } from '$mocks/data/people/response/PersonGrantResponseMock.ts';
import { RecommendedMoviesMappedMock } from '$mocks/data/recommendations/mapped/RecommendedMoviesMappedMock.ts';
import { RecommendedMoviesResponseMock } from '$mocks/data/recommendations/response/RecommendedMoviesResponseMock.ts';
import { ExtendedUsersResponseMock } from '$mocks/data/users/response/ExtendedUserSettingsResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { waitFor } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useComingSoonList } from './useComingSoonList.ts';

const recommendedKeys = RecommendedMoviesMappedMock.map(({ key }) => key);
const lastKey = assertDefined(recommendedKeys.at(-1));
const lastMovie = assertDefined(RecommendedMoviesResponseMock.at(-1));

function mockAccount({ vip, status = 200 }: { vip: boolean; status?: number }) {
  const user = deepAssign(clone(ExtendedUsersResponseMock), {
    user: { vip, vip_ep: vip, director: false },
  });

  server.use(
    http.get('http://localhost/users/settings', () => HttpResponse.json(user)),
    http.get('http://localhost/users/me/following/people/titles', () =>
      HttpResponse.json(
        [
          {
            type: 'movie',
            movie: 'movie' in lastMovie ? lastMovie.movie : lastMovie,
            people: [{ person: PersonGrantResponseMock, roles: ['acting'] }],
          },
        ],
        { status },
      ),
    ),
  );
}

async function renderKeys(
  props: Partial<Parameters<typeof useComingSoonList>[0]> = {},
) {
  const { list } = await renderStore(() =>
    useComingSoonList({ type: 'movie', limit: 10, ...props }),
  );
  const shown: string[][] = [];
  list.subscribe((entries) => shown.push(entries.map(({ key }) => key)));
  await waitFor(() =>
    expect(shown.at(-1)).toHaveLength(recommendedKeys.length),
  );
  await new Promise((resolve) => setTimeout(resolve, 50));

  return assertDefined(shown.at(-1));
}

describe('store: useComingSoonList', () => {
  beforeEach(() => {
    setAuthorization(true);
    localStorage.setItem(
      FEATURE_FLAG_LOCAL_STORAGE_KEY,
      JSON.stringify({ [FeatureFlag.FollowCastCrew]: true }),
    );
  });

  afterEach(() => localStorage.removeItem(FEATURE_FLAG_LOCAL_STORAGE_KEY));

  it('should put titles from followed people first for VIPs', async () => {
    mockAccount({ vip: true });

    expect(await renderKeys()).toEqual([
      lastKey,
      ...recommendedKeys.filter((key) => key !== lastKey),
    ]);
  });

  it('should only show recommendations to free users', async () => {
    mockAccount({ vip: false });

    expect(await renderKeys()).toEqual(recommendedKeys);
  });

  it('should only show recommendations while a filter is on', async () => {
    mockAccount({ vip: true });

    expect(await renderKeys({ filter: { genres: 'drama' } })).toEqual(
      recommendedKeys,
    );
  });

  it('should still show recommendations when followed titles fail', async () => {
    mockAccount({ vip: true, status: 400 });

    expect(await renderKeys()).toEqual(recommendedKeys);
  });
});
