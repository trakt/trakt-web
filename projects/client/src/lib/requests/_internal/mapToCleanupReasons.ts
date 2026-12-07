import type { ListedAllResponse } from '@trakt/api';
import type { CleanupReason } from '../models/CleanupReason.ts';

type CleanupReasonResponse = NonNullable<
  ListedAllResponse['cleanup_reasons']
>[number];

function mapToCleanupReason(
  reason: CleanupReasonResponse,
): CleanupReason | undefined {
  switch (reason.type) {
    case 'age':
      return reason.years == null
        ? undefined
        : { type: 'age', years: reason.years };
    case 'rating':
      return reason.rating == null
        ? undefined
        : { type: 'rating', rating: reason.rating };
    case 'ended':
      return (reason.status === 'ended' || reason.status === 'canceled') &&
        reason.seasons != null
        ? { type: 'ended', status: reason.status, seasons: reason.seasons }
        : undefined;
    case 'runtime':
      return reason.minutes == null
        ? undefined
        : { type: 'runtime', minutes: reason.minutes };
    case 'taste':
      return { type: 'taste' };
    default:
      return undefined;
  }
}

export function mapToCleanupReasons(
  reasons: ListedAllResponse['cleanup_reasons'],
): CleanupReason[] | undefined {
  const mapped = reasons
    ?.map(mapToCleanupReason)
    .filter((reason) => reason != null);

  return mapped?.length ? mapped : undefined;
}
