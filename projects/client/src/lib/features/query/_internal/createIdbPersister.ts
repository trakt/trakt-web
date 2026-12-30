import { NOOP_FN } from '$lib/utils/constants.ts';
import { error } from '$lib/utils/console/print.ts';
import { monitor } from '$lib/utils/perf/monitor.ts';
import { time } from '$lib/utils/timing/time.ts';
import { notifyManager } from '@tanstack/query-core';
import {
  type AsyncStorage,
  experimental_createQueryPersister,
  type PersistedQuery,
} from '@tanstack/query-persist-client-core';
import { clear, del, entries, get, set } from 'idb-keyval';
import { createIdbStore } from '$lib/utils/storage/createIdbStore.ts';
import * as Sentry from '@sentry/sveltekit';
import { readAccountId } from '$lib/features/auth/readAccountId.ts';
import { PERSISTED_QUERY_STORE } from './PERSISTED_QUERY_STORE.ts';
import { toPersistedQueryName } from './toPersistedQueryName.ts';
import { hasIndexedDb } from '$lib/utils/storage/hasIndexedDb.ts';

const MAX_AGE_MS = time.days(1);

// Bump on any change to the persisted format. Stale entries are evicted on
// read via the persister's buster check.
const BUSTER = 'v4';

function trackStorage(action: 'restore' | 'persist', key: string) {
  Sentry.addBreadcrumb({
    category: 'query.persister',
    message: `${action} ${toPersistedQueryName(key)}`,
    level: 'info',
  });
}

const handleError = (e: unknown) => {
  error('IDB Persister Error:', e);
};

// `idb-keyval`'s lazy open throws synchronously, so a chained `.catch()` never
// attaches.
async function orUndefined<T>(
  operation: () => Promise<T>,
): Promise<T | undefined> {
  try {
    return await operation();
  } catch (e) {
    handleError(e);
    return undefined;
  }
}

// Storage round-trips PersistedQuery through IDB structured clone, so Dates,
// Maps, Sets, and other built-ins survive rehydration. The default JSON
// serializer would coerce them to plain strings/objects and break consumers
// that depend on their prototypes.
type StoredQuery = PersistedQuery & {
  clonedAt: Date;
  accountId: string | null;
};

function createIdbStorage(): AsyncStorage<StoredQuery> {
  const store = createIdbStore(
    PERSISTED_QUERY_STORE.dbName,
    PERSISTED_QUERY_STORE.storeName,
  );

  return {
    getItem: monitor((key: string) => {
      trackStorage('restore', key);
      return orUndefined(() => get<StoredQuery>(key, store));
    }, 'IDB Restorer'),
    setItem: monitor((key: string, value: StoredQuery) => {
      trackStorage('persist', key);
      return orUndefined(() => set(key, value, store));
    }, 'IDB Persister'),
    removeItem: (key: string) => orUndefined(() => del(key, store)),
    entries: async () => {
      const rows = await orUndefined(() => entries<string, StoredQuery>(store));

      if (!rows) {
        await orUndefined(() => clear(store));
        return [];
      }

      return rows.map(([k, v]) => [String(k), v]);
    },
  };
}

function isStoredQuery(value: unknown): value is StoredQuery {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as StoredQuery).state === 'object' &&
    (value as StoredQuery).state !== null &&
    (value as StoredQuery).clonedAt instanceof Date
  );
}

// Default serializer is JSON. We pass identity because idb-keyval already
// round-trips through IDB structured clone, preserving Date/Map/Set prototypes.
// Validate shape on read so stale JSON-string entries from prior deploys throw
// inside the persister's deserialize-try block, which removes and skips them.
const serialize = (value: PersistedQuery): StoredQuery => ({
  ...value,
  clonedAt: new Date(),
  accountId: readAccountId(),
});
const deserialize = (value: StoredQuery): PersistedQuery => {
  if (!isStoredQuery(value)) {
    throw new TypeError('Invalid persisted query shape');
  }
  if (value.accountId !== readAccountId()) {
    throw new TypeError('Persisted query of another account');
  }
  return value;
};

type PersisterFn = ReturnType<
  typeof experimental_createQueryPersister
>['persisterFn'];

function refetchStaleRestores(persisterFn: PersisterFn): PersisterFn {
  return async (queryFn, context, query) => {
    let hasFetched = false;
    const data = await persisterFn(
      (fetchContext) => {
        hasFetched = true;
        return queryFn(fetchContext);
      },
      context,
      query,
    );

    if (!hasFetched) {
      notifyManager.schedule(() => {
        if (query.isStale()) query.fetch().catch(NOOP_FN);
      });
    }

    return data;
  };
}

const NATIVE_CODE = /\[native code\]/;

function toIndexedDbOrigin(): string {
  if (!hasIndexedDb()) return 'missing';

  const source = Function.prototype.toString.call(indexedDB.open);
  return NATIVE_CODE.test(source) ? 'native' : 'patched';
}

/**
 * Per-query IDB persister via TanStack's experimental_createQueryPersister.
 * Each query writes to its own IDB key, so writes never serialize the whole
 * cache. Restore is lazy: a query is rehydrated only when its observer
 * subscribes.
 */
export function createIdbPersister() {
  Sentry.setTag('indexeddb', toIndexedDbOrigin());

  const persister = experimental_createQueryPersister<StoredQuery>({
    storage: createIdbStorage(),
    serialize,
    deserialize,
    buster: BUSTER,
    maxAge: MAX_AGE_MS,
    refetchOnRestore: false,
  });

  return {
    ...persister,
    persisterFn: refetchStaleRestores(persister.persisterFn),
  };
}
