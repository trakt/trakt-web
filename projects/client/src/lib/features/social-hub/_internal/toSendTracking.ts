import type { AnalyticsEventDataMap } from '$lib/features/analytics/events/AnalyticsEventDataMap.ts';
import type { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import type { ShareSendOutcome } from '$lib/requests/models/ShareSendOutcome.ts';
import { SENDABLE_ROUTES } from './SENDABLE_ROUTES.ts';

type SendTracking = AnalyticsEventDataMap[typeof AnalyticsEvent.SocialSend];

type ToSendTrackingParams = {
  source: string;
  path: string;
  outcome: ShareSendOutcome;
  totalItems: number;
};

function toSendOutcome(outcome: ShareSendOutcome): SendTracking['outcome'] {
  switch (outcome.status) {
    case 'sent':
      return outcome.rejected === 0 ? 'sent' : 'partial';
    case 'limit-reached':
      return 'limit';
    case 'not-friends':
      return 'rejected';
    case 'failed':
      return 'error';
  }
}

export function toSendTracking({
  source,
  path,
  outcome,
  totalItems,
}: ToSendTrackingParams): SendTracking {
  const route = SENDABLE_ROUTES.find(({ pattern }) => pattern.test(path));

  return {
    source,
    type: route?.type ?? 'other',
    outcome: toSendOutcome(outcome),
    totalItems,
    successCount: outcome.status === 'sent' ? outcome.sent.length : 0,
  };
}
