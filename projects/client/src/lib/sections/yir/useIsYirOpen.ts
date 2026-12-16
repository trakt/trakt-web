import { concat, defer, map, type Observable, of, timer } from 'rxjs';
import { YIR_OPENS_AT } from './YIR_OPENS_AT.ts';

const MAX_TIMER_DELAY = 2_147_483_647;

export function useIsYirOpen(year: number): Observable<boolean> {
  return defer(() => {
    const opensAt = YIR_OPENS_AT[year];
    if (opensAt == null) return of(false);

    const delay = Date.parse(opensAt) - Date.now();
    if (delay <= 0) return of(true);
    if (delay > MAX_TIMER_DELAY) return of(false);

    return concat(of(false), timer(delay).pipe(map(() => true)));
  });
}
