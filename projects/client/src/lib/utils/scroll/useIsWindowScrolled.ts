import { GlobalEventBus } from '$lib/utils/events/GlobalEventBus.ts';
import { distinctUntilChanged, Observable } from 'rxjs';

export function useIsWindowScrolled(threshold = 0): Observable<boolean> {
  return new Observable<boolean>((subscriber) => {
    const emit = () =>
      subscriber.next((globalThis.window?.scrollY ?? 0) > threshold);

    emit();

    return GlobalEventBus.getInstance().register('scroll', emit);
  }).pipe(distinctUntilChanged());
}
