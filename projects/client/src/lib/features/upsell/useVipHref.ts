import { page } from '$app/state';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { VipPlanDuration } from '$lib/requests/models/VipPlanDuration.ts';
import { take } from 'rxjs';
import type { VipUpsellSource } from './models/VipUpsellSource.ts';
import { toVipHref } from './toVipHref.ts';

export function useVipHref() {
  const { user } = useUser();

  const isVip = () => {
    let current = false;
    user.pipe(take(1)).subscribe(($user) => {
      current = Boolean($user?.isVip);
    });
    return current;
  };

  return (source?: VipUpsellSource, plan?: VipPlanDuration) =>
    toVipHref({
      source,
      plan,
      from: isVip() ? undefined : `${page.url.pathname}${page.url.search}`,
    });
}
