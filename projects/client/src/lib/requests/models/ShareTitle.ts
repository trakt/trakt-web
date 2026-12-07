import { ShareTargetSchema } from '$lib/requests/models/ShareTarget.ts';
import { UserProfileSchema } from '$lib/requests/models/UserProfile.ts';
import { z } from 'zod';

export const ShareTitleSchema = z.object({
  key: z.string(),
  target: ShareTargetSchema,
  lastSharedAt: z.date(),
  unreadCount: z.number(),
  shareCode: z.string().nullable(),
  receivedFrom: z.array(UserProfileSchema),
  sentTo: z.array(UserProfileSchema),
});

export type ShareTitle = z.infer<typeof ShareTitleSchema>;
