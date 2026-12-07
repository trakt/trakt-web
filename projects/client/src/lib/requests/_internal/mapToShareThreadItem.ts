import { ShareResponseSchema } from '$lib/requests/models/ShareResponse.ts';
import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';
import { z } from 'zod';
import { mapToShareTarget } from './mapToShareTarget.ts';
import { ShareTargetResponseSchema } from './ShareTargetResponseSchema.ts';
import { toShareTargetKey } from './toShareTargetKey.ts';

const BaseSchema = z.object({
  direction: z.enum(['sent', 'received']),
  sent_at: z.string().nullable(),
  opened_at: z.string().nullable(),
  response: ShareResponseSchema.optional(),
});

export const ShareThreadItemResponseSchema = z.intersection(
  BaseSchema,
  ShareTargetResponseSchema,
);

type ShareThreadItemResponse = z.infer<typeof ShareThreadItemResponseSchema>;

const toDate = (value: string | null) => (value ? new Date(value) : null);

type ShareThreadItemEntry = Omit<ShareThreadItem, 'shareCode'>;

export function mapToShareThreadItem(
  item: ShareThreadItemResponse,
): ShareThreadItemEntry {
  const target = mapToShareTarget(item);

  return {
    key: `${item.direction}-${toShareTargetKey(target)}`,
    direction: item.direction,
    sentAt: toDate(item.sent_at),
    openedAt: toDate(item.opened_at),
    response: item.response ?? null,
    target,
  };
}
