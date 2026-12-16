import { ClientStateKey } from '$lib/features/client-state/models/ClientStateKey.ts';
import { useClientRecord } from '$lib/features/client-state/useClientRecord.ts';
import { map } from 'rxjs';

export function useReelSeen(year: number) {
  const reels = useClientRecord(ClientStateKey.Reels);
  const id = `yir-${year}`;

  const markSeen = () =>
    reels.update(id, (record) => ({
      ...record,
      seenAt: record?.seenAt ?? Date.now(),
    }));

  return {
    isSeen: reels.entry(id).pipe(map((record) => record?.seenAt != null)),
    markSeen,
  };
}
