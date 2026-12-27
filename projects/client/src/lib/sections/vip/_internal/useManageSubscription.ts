import { BehaviorSubject } from 'rxjs';
import type { ManageFailure } from './models/ManageFailure.ts';
import { useVip } from './useVip.ts';

export function useManageSubscription() {
  const { manageSubscription, isFetching } = useVip();
  const failure = new BehaviorSubject<ManageFailure | null>(null);

  const manage = async () => {
    try {
      const result = await manageSubscription();

      if (result.kind === 'redirect') {
        globalThis.window.location.href = result.url;
        return;
      }

      failure.next(
        result.kind === 'missing-subscription' ? 'missing' : 'manage',
      );
    } catch (error) {
      failure.next('manage');
      throw error;
    }
  };

  return {
    manage,
    failure: failure.asObservable(),
    dismissFailure: () => failure.next(null),
    isFetching,
  };
}
