import { afterEach, describe, expect, it, vi } from 'vitest';
import { createIdbStore } from './createIdbStore.ts';

type FakeRequest = {
  result: unknown;
  error: Error | null;
  transaction?: { abort: () => void };
  onupgradeneeded?: () => void;
  onsuccess?: () => void;
  onerror?: () => void;
  onblocked?: () => void;
};

function createFakeDatabase(existingStores: string[] = []) {
  const stores = new Set(existingStores);
  const objectStore = { name: 'store' };
  const transaction = Object.assign(new EventTarget(), {
    error: null as Error | null,
    objectStore: () => objectStore,
  });

  return {
    stores,
    objectStore,
    transaction,
    db: {
      objectStoreNames: { contains: (name: string) => stores.has(name) },
      createObjectStore: vi.fn((name: string) => {
        if (stores.has(name)) throw new Error('ConstraintError');
        stores.add(name);
      }),
      transaction: vi.fn(() => transaction),
      onclose: null as (() => void) | null,
    },
  };
}

function stubOpen(run: (request: FakeRequest) => void) {
  const open = vi.fn(() => {
    const request: FakeRequest = { result: undefined, error: null };
    queueMicrotask(() => run(request));
    return request;
  });
  vi.stubGlobal('indexedDB', { open });
  return open;
}

describe('util: createIdbStore', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should create the object store on first open', async () => {
    const fake = createFakeDatabase();
    stubOpen((request) => {
      request.result = fake.db;
      request.onupgradeneeded?.();
      request.onsuccess?.();
    });

    const store = createIdbStore('db', 'items');
    const result = await store('readonly', (objectStore) => objectStore);

    expect(fake.stores.has('items')).toBe(true);
    expect(result).toBe(fake.objectStore);
  });

  it('should not recreate a store that already exists', async () => {
    const fake = createFakeDatabase(['items']);
    stubOpen((request) => {
      request.result = fake.db;
      request.onupgradeneeded?.();
      request.onsuccess?.();
    });

    const store = createIdbStore('db', 'items');

    await expect(store('readonly', () => 'ok')).resolves.toBe('ok');
    expect(fake.db.createObjectStore).not.toHaveBeenCalled();
  });

  it('should reject instead of throwing when the upgrade has no database', async () => {
    stubOpen((request) => {
      request.onupgradeneeded?.();
      request.onsuccess?.();
    });

    const store = createIdbStore('db', 'items');

    await expect(store('readonly', () => 'ok')).rejects.toThrow(
      'IndexedDB unavailable',
    );
  });

  it('should reject instead of throwing when the store cannot be created', async () => {
    const fake = createFakeDatabase();
    fake.db.createObjectStore.mockImplementation(() => {
      throw new Error('InvalidStateError');
    });
    stubOpen((request) => {
      request.result = fake.db;
      request.transaction = {
        abort: () => {
          request.error = new Error('AbortError');
          request.onerror?.();
        },
      };
      request.onupgradeneeded?.();
    });

    const store = createIdbStore('db', 'items');

    await expect(store('readonly', () => 'ok')).rejects.toThrow('AbortError');
  });

  it('should reject instead of throwing when the upgrade already finished', async () => {
    const fake = createFakeDatabase();
    fake.db.createObjectStore.mockImplementation(() => {
      throw new Error('InvalidStateError');
    });
    stubOpen((request) => {
      request.result = fake.db;
      request.transaction = {
        abort: () => {
          throw new Error('InvalidStateError');
        },
      };
      request.onupgradeneeded?.();
      request.error = new Error('AbortError');
      request.onerror?.();
    });

    const store = createIdbStore('db', 'items');

    await expect(store('readonly', () => 'ok')).rejects.toThrow('AbortError');
  });

  it('should reject a pending read when its transaction aborts', async () => {
    const fake = createFakeDatabase(['items']);
    const aborted = new DOMException('aborted', 'AbortError');
    stubOpen((request) => {
      request.result = fake.db;
      request.onsuccess?.();
    });

    const store = createIdbStore('db', 'items');
    const read = store('readonly', () => {
      queueMicrotask(() => {
        fake.transaction.error = aborted;
        fake.transaction.dispatchEvent(new Event('abort'));
      });
      return new Promise<never>(() => {});
    });

    await expect(read).rejects.toBe(aborted);
  });

  it('should retry opening after a failed open', async () => {
    const fake = createFakeDatabase(['items']);
    const open = stubOpen((request) => {
      if (open.mock.calls.length === 1) {
        request.error = new Error('denied');
        request.onerror?.();
        return;
      }
      request.result = fake.db;
      request.onsuccess?.();
    });

    const store = createIdbStore('db', 'items');

    await expect(store('readonly', () => 'ok')).rejects.toThrow('denied');
    await expect(store('readonly', () => 'ok')).resolves.toBe('ok');
    expect(open).toHaveBeenCalledTimes(2);
  });
  it('should reject instead of throwing when the browser refuses to open the database', async () => {
    const refused = new DOMException('refused', 'InvalidStateError');
    vi.stubGlobal('indexedDB', {
      open: vi.fn(() => {
        throw refused;
      }),
    });

    const store = createIdbStore('db', 'items');

    await expect(store('readonly', (objectStore) => objectStore)).rejects.toBe(
      refused,
    );
  });
});
