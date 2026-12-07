import { ShareResponseSchema } from '$lib/requests/models/ShareResponse.ts';
import { ShareTargetSchema } from '$lib/requests/models/ShareTarget.ts';
import { z } from 'zod';

export const ShareThreadItemSchema = z.object({
  key: z.string(),
  direction: z.enum(['sent', 'received']),
  sentAt: z.date().nullable(),
  openedAt: z.date().nullable(),
  shareCode: z.string().nullable(),
  response: ShareResponseSchema.nullable(),
  target: ShareTargetSchema,
});

export type ShareThreadItem = z.infer<typeof ShareThreadItemSchema>;
