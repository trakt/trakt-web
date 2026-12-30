import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';

const STORAGE_KEY = 'trakt-pending-streaming-connection';
const MAX_AGE_MS = time.hours(1);

const PendingConnectionSchema = z.object({
  serviceId: z.string().min(1),
  startedAt: z.number(),
});

function parsePending(value: string | null) {
  try {
    return PendingConnectionSchema.safeParse(JSON.parse(value ?? '')).data;
  } catch {
    return undefined;
  }
}

export const pendingStreamingConnection = {
  start: (serviceId: string) =>
    safeLocalStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ serviceId, startedAt: Date.now() }),
    ),
  take: (): string | null => {
    const pending = parsePending(safeLocalStorage.getItem(STORAGE_KEY));
    safeLocalStorage.removeItem(STORAGE_KEY);

    if (!pending) return null;
    if (Date.now() - pending.startedAt > MAX_AGE_MS) return null;

    return pending.serviceId;
  },
};
