import z from 'zod';

export const AvatarSchema = z.object({
  url: z.string(),
  fallback: z.string(),
});

export type Avatar = z.infer<typeof AvatarSchema>;
