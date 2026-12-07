import { z } from 'zod';

export const ShareResponseSchema = z.object({
  watched: z.boolean(),
  rating: z.number().nullable(),
  reaction: z.object({ type: z.string(), emoji: z.string() }).nullable(),
  note: z
    .object({ text: z.string().nullable(), spoiler: z.boolean() })
    .nullable(),
});

export type ShareResponse = z.infer<typeof ShareResponseSchema>;
