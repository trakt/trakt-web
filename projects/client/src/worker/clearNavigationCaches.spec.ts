import { afterEach, describe, expect, it, vi } from 'vitest';
import { CacheKey } from './CacheKey.ts';
import { clearNavigationCaches } from './clearNavigationCaches.ts';

describe('util: clearNavigationCaches', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('should delete the cached pages of every build and nothing else', async () => {
    const remove = vi.fn().mockResolvedValue(true);
    const pages = [`${CacheKey.navigation}-one`, `${CacheKey.navigation}-two`];
    vi.stubGlobal('caches', {
      keys: () => Promise.resolve([...pages, CacheKey.manifest]),
      delete: remove,
    });

    await clearNavigationCaches();

    expect(remove.mock.calls.flat()).toEqual(pages);
  });

  it('should settle when cache storage is blocked', async () => {
    vi.stubGlobal('caches', { keys: () => Promise.reject(new Error()) });

    await expect(clearNavigationCaches()).resolves.toBeUndefined();
  });
});
