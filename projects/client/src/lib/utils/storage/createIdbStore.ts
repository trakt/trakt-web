import type { UseStore } from 'idb-keyval';

function toDatabase(request: IDBOpenDBRequest): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => {
      const db = request.result as IDBDatabase | null | undefined;
      return db ? resolve(db) : reject(new Error('IndexedDB unavailable'));
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('IndexedDB blocked'));
  });
}

function ensureObjectStore(request: IDBOpenDBRequest, storeName: string) {
  const db = request.result as IDBDatabase | null | undefined;
  if (!db) return;
  if (db.objectStoreNames.contains(storeName)) return;

  db.createObjectStore(storeName);
}

function abortUpgrade(request: IDBOpenDBRequest) {
  try {
    request.transaction?.abort();
  } catch {
    return;
  }
}

function openDatabase(dbName: string, storeName: string): Promise<IDBDatabase> {
  try {
    const request = indexedDB.open(dbName);
    request.onupgradeneeded = () => {
      try {
        ensureObjectStore(request, storeName);
      } catch {
        abortUpgrade(request);
      }
    };

    return toDatabase(request);
  } catch (error) {
    return Promise.reject(error);
  }
}

function rejectOnAbort(transaction: IDBTransaction): Promise<never> {
  return new Promise((_, reject) => {
    transaction.addEventListener(
      'abort',
      () =>
        reject(transaction.error ?? new Error('IndexedDB transaction aborted')),
      { once: true },
    );
  });
}

export function createIdbStore(dbName: string, storeName: string): UseStore {
  let pending: Promise<IDBDatabase> | undefined;

  const getDatabase = () => {
    if (pending) return pending;

    const opened = openDatabase(dbName, storeName);
    pending = opened;
    opened.then(
      (db) => {
        db.onclose = () => (pending = undefined);
      },
      () => (pending = undefined),
    );

    return opened;
  };

  return (txMode, callback) =>
    getDatabase().then((db) => {
      const transaction = db.transaction(storeName, txMode);

      return Promise.race([
        callback(transaction.objectStore(storeName)),
        rejectOnAbort(transaction),
      ]);
    });
}
