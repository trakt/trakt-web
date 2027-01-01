import { z } from 'zod';
import { HttpsUrlSchema } from './HttpsUrlSchema.ts';

/**
 * All percentages of the picture: the focus point, where a sideways pan ends,
 * and how wide the face at the focus point is.
 */
export const RecapStillSchema = z.object({
  url: HttpsUrlSchema,
  x: z.number(),
  y: z.number(),
  toX: z.number().nullish(),
  face: z.number().nullish(),
});

export type RecapStill = z.infer<typeof RecapStillSchema>;
