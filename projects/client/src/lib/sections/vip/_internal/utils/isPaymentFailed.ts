import type { VipSubscription } from '$lib/requests/models/VipSubscription.ts';
import { time } from '$lib/utils/timing/time.ts';
import { isStripeGateway } from './isStripeGateway.ts';

const LATE_CHARGE_WINDOW = time.days(3);
const RETRY_WINDOW = time.days(31);

type IsPaymentFailedParams = {
  subscription:
    | Pick<VipSubscription, 'type' | 'gateway' | 'isCancelled' | 'expiresAt'>
    | Nil;
  now: Date;
  isReported: boolean;
};

export function isPaymentFailed({
  subscription,
  now,
  isReported,
}: IsPaymentFailedParams): boolean {
  if (!subscription?.expiresAt) return false;
  if (subscription.type === 'life' || subscription.isCancelled) return false;
  if (!isStripeGateway(subscription.gateway)) return false;

  const overdue = now.getTime() - subscription.expiresAt.getTime();
  const minimum = isReported ? 0 : LATE_CHARGE_WINDOW;
  return overdue >= minimum && overdue < RETRY_WINDOW;
}
