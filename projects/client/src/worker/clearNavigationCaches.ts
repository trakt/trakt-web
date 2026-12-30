import { CacheKey } from './CacheKey.ts';

export async function clearNavigationCaches(): Promise<void> {
  if (!('caches' in globalThis)) return;

  const keys = await caches.keys().catch(() => []);
  const navigationKeys = keys.filter((key) =>
    key.startsWith(CacheKey.navigation),
  );

  await Promise.allSettled(navigationKeys.map((key) => caches.delete(key)));
}
