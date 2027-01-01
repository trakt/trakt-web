import { z } from 'zod';
import { HttpsUrlSchema } from './HttpsUrlSchema.ts';
import { RecapStillSchema } from './RecapStill.ts';

/** Where a character is at the end of a season, or an open question when it is about nobody. */
export const RecapStandingSchema = z.object({
  key: z.string(),
  /** The opening words of the line, when they name who it is about. */
  about: z.string().nullable(),
  text: z.string(),
  /** One for each person named in `about`, when we have their photo. */
  portraits: z.array(HttpsUrlSchema),
  still: RecapStillSchema.nullable(),
});

export type RecapStanding = z.infer<typeof RecapStandingSchema>;
