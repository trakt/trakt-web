import { clearPersistedQueries } from '$lib/features/query/clearPersistedQueries.ts';
import { delay } from '$lib/utils/timing/delay.ts';
import { time } from '$lib/utils/timing/time.ts';
import { clearNavigationCaches } from '$worker/clearNavigationCaches.ts';

const CLEANUP_TIMEOUT_MS = time.seconds(3);

export async function clearAccountData(): Promise<void> {
  await Promise.race([
    Promise.all([clearPersistedQueries(), clearNavigationCaches()]),
    delay(CLEANUP_TIMEOUT_MS),
  ]);
}
