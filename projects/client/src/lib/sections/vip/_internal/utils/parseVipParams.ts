import {
  type VipFlow,
  VipFlowSchema,
} from '$lib/features/upsell/models/VipFlow.ts';
import type { VipUpsellSource } from '$lib/features/upsell/models/VipUpsellSource.ts';
import { toVipReturnPath } from '$lib/features/upsell/toVipReturnPath.ts';
import { toVipUpsellSource } from '$lib/features/upsell/toVipUpsellSource.ts';
import {
  type VipPlanDuration,
  VipPlanDurationSchema,
} from '$lib/requests/models/VipPlanDuration.ts';
import {
  type CheckoutState,
  CheckoutStateSchema,
} from '../models/CheckoutState.ts';
import { toConnectReturnUrl } from './toConnectReturnUrl.ts';
import { toYirEmailReturnPath } from './toYirEmailReturnPath.ts';

const FLOW_BY_PATH: Readonly<Record<string, VipFlow>> = {
  '/vip/renew': 'renew',
  '/vip/cancel': 'switch',
};

type VipParams = {
  source: VipUpsellSource;
  plan: VipPlanDuration | null;
  flow: VipFlow;
  checkout: CheckoutState | null;
  from: string | null;
};

function toFlow({
  pathname,
  searchParams,
}: Pick<URL, 'pathname' | 'searchParams'>) {
  const flow = VipFlowSchema.safeParse(searchParams.get('flow'));
  if (flow.success) return flow.data;

  return FLOW_BY_PATH[pathname.replace(/\/$/, '')] ?? 'new';
}

function toCheckoutState(value: string | null): CheckoutState | null {
  return CheckoutStateSchema.safeParse(value).data ?? null;
}

export function parseVipParams(
  url: Pick<URL, 'pathname' | 'searchParams'>,
): VipParams {
  const { searchParams } = url;
  const plan = VipPlanDurationSchema.safeParse(searchParams.get('plan'));

  return {
    source: toVipUpsellSource(searchParams.get('source')),
    plan: plan.success ? plan.data : null,
    flow: toFlow(url),
    checkout: toCheckoutState(searchParams.get('checkout')),
    from:
      toVipReturnPath(searchParams.get('from')) ??
      toYirEmailReturnPath(url) ??
      toConnectReturnUrl(searchParams.get('from')),
  };
}
