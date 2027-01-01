import { z } from 'zod';
import { RecapStillSchema } from './RecapStill.ts';

export const RecapMomentSchema = z.object({
  key: z.string(),
  text: z.string(),
  episode: z.object({ number: z.number(), title: z.string() }).nullable(),
  still: RecapStillSchema.nullable(),
});

export type RecapMoment = z.infer<typeof RecapMomentSchema>;
