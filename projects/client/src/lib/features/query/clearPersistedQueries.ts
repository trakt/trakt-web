import { createIdbStore } from '$lib/utils/storage/createIdbStore.ts';
import { hasIndexedDb } from '$lib/utils/storage/hasIndexedDb.ts';
import { clear } from 'idb-keyval';
import { PERSISTED_QUERY_STORE } from './_internal/PERSISTED_QUERY_STORE.ts';

export async function clearPersistedQueries(): Promise<void> {
  if (!hasIndexedDb()) return;

  const { dbName, storeName } = PERSISTED_QUERY_STORE;

  try {
    await clear(createIdbStore(dbName, storeName));
  } catch {
    return;
  }
}
