import { useQueryClient } from '$lib/features/query/_internal/queryClientContext.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { followedPeopleQuery } from '$lib/requests/queries/people/followedPeopleQuery.ts';
import type { QueryClient } from '@tanstack/query-core';
import { distinctUntilChanged, map, type Observable, shareReplay } from 'rxjs';

type PersonIds = Observable<ReadonlySet<number>>;

const personIdsByClient = new WeakMap<QueryClient, PersonIds>();

export function useFollowedPersonIds(): PersonIds {
  const client = useQueryClient();
  const existing = personIdsByClient.get(client);
  if (existing) return existing;

  const personIds: PersonIds = useQuery(followedPeopleQuery()).pipe(
    map(($query) => $query.data),
    distinctUntilChanged(),
    map((data) => new Set((data ?? []).map(({ person }) => person.id))),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  personIdsByClient.set(client, personIds);
  return personIds;
}
