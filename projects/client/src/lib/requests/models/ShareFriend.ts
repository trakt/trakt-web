import { UserProfileSchema } from '$lib/requests/models/UserProfile.ts';
import { z } from 'zod';

export const ShareFriendSchema = z.object({
  user: UserProfileSchema,
  lastSharedAt: z.date().nullable(),
  unreadCount: z.number(),
});

export type ShareFriend = z.infer<typeof ShareFriendSchema>;
