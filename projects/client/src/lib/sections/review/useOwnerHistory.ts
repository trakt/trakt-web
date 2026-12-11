import {
  type UserHistory,
  useCurrentUserHistory,
} from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { resolveSlurm } from '$lib/features/webview/resolveSlurm.ts';
import { map, type Observable } from 'rxjs';

type OwnerHistoryRange = {
  startDate: Date;
  endDate: Date;
  isEnabled: boolean;
};

export function useOwnerHistory(
  range: Observable<OwnerHistoryRange>,
): Observable<UserHistory | null> {
  const slurm = resolveSlurm();
  if (!slurm) return useUser().history;

  const { history } = useCurrentUserHistory(
    range.pipe(
      map(({ startDate, endDate, isEnabled }) => ({
        slurm,
        startAt: startDate.toISOString(),
        endAt: endDate.toISOString(),
        isEnabled,
      })),
    ),
  );

  return history;
}
