import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PersonGrantResponseMock } from '$mocks/data/people/response/PersonGrantResponseMock.ts';
import { RecommendedMoviesResponseMock } from '$mocks/data/recommendations/response/RecommendedMoviesResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { waitFor } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  type FollowedTitlesState,
  useLocalizedFollowedTitles,
} from './useLocalizedFollowedTitles.ts';

vi.mock('$lib/features/i18n/index.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('$lib/features/i18n/index.ts')>()),
  languageTag: () => 'nl',
  getLanguageAndRegion: () => ({ language: 'nl', region: 'nl' }),
}));

const recommended = assertDefined(RecommendedMoviesResponseMock.at(0));
const movie = 'movie' in recommended ? recommended.movie : recommended;

function stubServer({ intlStatus = 200 } = {}) {
  server.use(
    http.get('http://localhost/users/me/following/people/titles', () =>
      HttpResponse.json([
        {
          type: 'movie',
          movie,
          people: [{ person: PersonGrantResponseMock, roles: ['acting'] }],
        },
      ]),
    ),
    http.get('http://localhost/v3/intl/bulk', () =>
      HttpResponse.json(
        { movie: { [movie.ids.trakt]: { title: 'Nederlandse titel' } } },
        { status: intlStatus },
      ),
    ),
  );
}

async function renderTitles() {
  const store = await renderStore(() => ({
    state: useLocalizedFollowedTitles(),
  }));
  const seen: FollowedTitlesState[] = [];
  store.state.subscribe((state) => seen.push(state));
  await waitFor(() => expect(seen.at(-1)?.isLoading).toBe(false));

  return seen.map(({ titles }) => titles.map(({ media }) => media.title));
}

describe('store: useLocalizedFollowedTitles', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should keep loading until the titles are translated', async () => {
    stubServer();

    expect(await renderTitles()).toEqual([[], ['Nederlandse titel']]);
  });

  it('should show the original titles when translating fails', async () => {
    stubServer({ intlStatus: 400 });

    expect((await renderTitles()).at(-1)).toEqual([movie.title]);
  });
});
