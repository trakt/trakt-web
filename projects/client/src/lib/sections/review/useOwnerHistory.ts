import {
  type UserHistory,
  useCurrentUserHistory,
} from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { combineLatest, map, type Observable } from 'rxjs';

type OwnerHistoryRange = {
  startDate: Date;
  endDate: Date;
  isEnabled: boolean;
  slurm?: string;
};

export function useOwnerHistory(
  range: Observable<OwnerHistoryRange>,
): Observable<UserHistory | null> {
  const { history: sessionHistory } = useUser();
  const { history: tokenHistory } = useCurrentUserHistory(
    range.pipe(
      map(({ startDate, endDate, isEnabled, slurm }) => ({
        slurm,
        startAt: startDate.toISOString(),
        endAt: endDate.toISOString(),
        isEnabled: isEnabled && Boolean(slurm),
      })),
    ),
  );

  return combineLatest([range, sessionHistory, tokenHistory]).pipe(
    map(([{ slurm }, $sessionHistory, $tokenHistory]) =>
      slurm ? $tokenHistory : $sessionHistory,
    ),
  );
}
