import { SocialUserResponseSchema } from '$lib/requests/models/SocialUserResponse.ts';
import { z } from 'zod';
import { ShareTargetResponseSchema } from './ShareTargetResponseSchema.ts';

export const ShareTitleResponseSchema = z.intersection(
  z.object({
    last_shared_at: z.string(),
    unread_count: z.number(),
    share_code: z.string().nullable(),
    received_from: z.array(SocialUserResponseSchema),
    sent_to: z.array(SocialUserResponseSchema),
  }),
  ShareTargetResponseSchema,
);

export type ShareTitleResponse = z.infer<typeof ShareTitleResponseSchema>;
