import { z } from 'zod';

export const ShareOpinionSchema = z.object({
  watched: z.boolean(),
  watchlisted: z.boolean().default(false),
  rating: z.number().nullable(),
  reaction: z.object({ type: z.string(), emoji: z.string() }).nullable(),
  note: z
    .object({ text: z.string().nullable(), spoiler: z.boolean() })
    .nullable(),
});

export type ShareOpinion = z.infer<typeof ShareOpinionSchema>;
