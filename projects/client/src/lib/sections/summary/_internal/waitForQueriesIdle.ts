import type { Query, QueryClient } from '@tanstack/query-core';

type WaitForQueriesIdleParams = {
  client: QueryClient;
  onIdle: (hasWaited: boolean) => void;
  quietMs?: number;
  longestMs?: number;
};

/*
  The summary page's readiness. Every block on it asks for its own data the
  moment it mounts (ratings, insights, trivia, social, the watching count,
  awards, streaming...), and the layout is only final once all of those
  answers are in. This calls onIdle once the query cache has had no first
  load in flight for a short beat - a request that starts right after another
  one finishes still counts as loading - or after longestMs, whatever is
  pending.

  Only first loads count. A refetch of data already on hand does not move
  the layout, and a request that has failed once waits seconds between
  retries and ends as an error anyway; holding the page for either would
  only make it slower.

  When nothing is loading at the first look (a title opened again, all of it
  still in the cache) onIdle runs at once with hasWaited false, so the page
  can show without a beat or a fade.
*/
const isFirstLoad = (query: Query) =>
  query.state.data === undefined && query.state.fetchFailureCount === 0;

const isLoading = (client: QueryClient) =>
  client.isFetching({ predicate: isFirstLoad }) > 0;

export function waitForQueriesIdle({
  client,
  onIdle,
  quietMs = 200,
  longestMs = 4000,
}: WaitForQueriesIdleParams) {
  if (!isLoading(client)) {
    onIdle(false);
    return () => {};
  }

  let quiet = 0;
  let isDone = false;

  const stop = () => {
    window.clearTimeout(quiet);
    window.clearTimeout(longest);
    unsubscribe();
  };

  const finish = () => {
    if (isDone) return;
    isDone = true;
    stop();
    onIdle(true);
  };

  const check = () => {
    window.clearTimeout(quiet);
    if (isLoading(client)) return;
    quiet = window.setTimeout(finish, quietMs);
  };

  const unsubscribe = client.getQueryCache().subscribe(check);
  const longest = window.setTimeout(finish, longestMs);

  return stop;
}
