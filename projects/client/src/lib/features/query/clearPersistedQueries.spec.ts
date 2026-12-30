import { afterEach, describe, expect, it, vi } from 'vitest';

const idb = vi.hoisted(() => ({ clear: vi.fn() }));
vi.mock('idb-keyval', () => idb);

async function clearPersistedQueries() {
  vi.resetModules();
  const module = await import('./clearPersistedQueries.ts');
  return module.clearPersistedQueries();
}

describe('util: clearPersistedQueries', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    idb.clear.mockReset();
  });

  it('should clear the saved queries', async () => {
    vi.stubGlobal('indexedDB', { open: vi.fn() });
    idb.clear.mockResolvedValue(undefined);

    await clearPersistedQueries();

    expect(idb.clear).toHaveBeenCalledOnce();
  });

  it('should settle when storage is blocked', async () => {
    vi.stubGlobal('indexedDB', { open: vi.fn() });
    idb.clear.mockRejectedValue(new DOMException('blocked', 'SecurityError'));

    await expect(clearPersistedQueries()).resolves.toBeUndefined();
  });

  it('should settle when storage throws', async () => {
    vi.stubGlobal('indexedDB', { open: vi.fn() });
    idb.clear.mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    await expect(clearPersistedQueries()).resolves.toBeUndefined();
  });

  it('should do nothing without indexeddb', async () => {
    vi.stubGlobal('indexedDB', undefined);

    await clearPersistedQueries();

    expect(idb.clear).not.toHaveBeenCalled();
  });
});
