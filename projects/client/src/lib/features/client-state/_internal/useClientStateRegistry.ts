import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { saveClientStateRequest } from '$lib/requests/queries/users/saveClientStateRequest.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { map } from 'rxjs';
import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { ClientStateDefinition } from '../models/ClientStateDefinition.ts';
import { createClientStateStore } from './createClientStateStore.ts';

type ClientStateStore<T> = ReturnType<typeof createClientStateStore<T>>;

function createClientStateRegistry() {
  const { user, clientState } = useUser();
  const { mutate } = useMutation(
    defineMutation({
      key: 'client-state:save',
      request: saveClientStateRequest,
      invalidations: [],
      onFailure: 'silent',
    }),
  );
  const userId = user.pipe(map(($user) => $user?.id ?? 0));
  const stores = new Map<string, ClientStateStore<unknown>>();

  return <T>(definition: ClientStateDefinition<T>): ClientStateStore<T> => {
    const existing = stores.get(String(definition.key));
    if (existing) return existing as ClientStateStore<T>;

    const store = createClientStateStore({
      definition,
      userId,
      remote: clientState,
      save: mutate,
      storage: safeLocalStorage,
    });
    stores.set(String(definition.key), store as ClientStateStore<unknown>);
    return store;
  };
}

type ClientStateRegistry = ReturnType<typeof createClientStateRegistry>;

const clientStateContext = defineContext<ClientStateRegistry>();

export function useClientStateRegistry(): ClientStateRegistry {
  return clientStateContext.provide(createClientStateRegistry);
}
