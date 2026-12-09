import { AvatarSchema } from '$lib/requests/models/Avatar.ts';
import { UserNameSchema } from '$lib/requests/models/UserName.ts';
import { VipVeteranSchema } from '$lib/requests/models/VipVeteran.ts';
import z from 'zod';

export const UserProfileSchema = z.object({
  id: z.number(),
  key: z.string(),
  username: z.string(),
  name: UserNameSchema,
  private: z.boolean(),
  isVip: z.boolean(),
  isDirector: z.boolean(),
  isDeleted: z.boolean(),
  slug: z.string().nullish(),
  avatar: AvatarSchema,
  location: z.string().nullish(),
  about: z.string().nullish(),
  cover: z
    .object({
      url: z.string().nullish(),
    })
    .optional(),
  joinedAt: z.date().nullish(),
  veteran: VipVeteranSchema.nullish(),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;
