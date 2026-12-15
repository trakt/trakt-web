import { api } from '$lib/requests/api.ts';
import { retryWithRateLimit } from '$lib/sections/settings/sync/retryWithRateLimit.ts';

const SEARCH_LIMIT = 10;

export type ShowMatchQuery = {
  index: number;
  title: string;
  year?: number;
};

export type ShowMatchCandidate = {
  title: string;
  year?: number;
  tvdb?: number;
  imdb?: string;
};

export type ShowMatchResult = {
  index: number;
  candidates: ShowMatchCandidate[];
};

async function searchShow(
  { index, title }: ShowMatchQuery,
  signal?: AbortSignal,
): Promise<ShowMatchResult> {
  const response = await retryWithRateLimit(
    () =>
      api().search.exact({
        query: { query: title, limit: SEARCH_LIMIT },
        params: { type: 'show' },
      }),
    signal,
  );

  if (response.status !== 200) return { index, candidates: [] };

  const candidates = response.body.flatMap(({ show }) =>
    show
      ? [
          {
            title: show.title,
            year: show.year ?? undefined,
            tvdb: show.ids.tvdb ?? undefined,
            imdb: show.ids.imdb ?? undefined,
          },
        ]
      : [],
  );

  return { index, candidates };
}

export function matchShows(
  queries: ReadonlyArray<ShowMatchQuery>,
  signal?: AbortSignal,
): Promise<ShowMatchResult[]> {
  return Promise.all(
    queries.map((query) =>
      searchShow(query, signal).catch(() => ({
        index: query.index,
        candidates: [],
      })),
    ),
  );
}
