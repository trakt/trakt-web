import { z } from 'zod';
import { RecapMomentSchema } from './RecapMoment.ts';
import { RecapStandingSchema } from './RecapStanding.ts';

/** A season recap told in pictures: what happened in order, then where everyone stands. */
export const RecapScenesSchema = z.object({
  season: z.number(),
  moments: z.array(RecapMomentSchema),
  standings: z.array(RecapStandingSchema),
});

export type RecapScenes = z.infer<typeof RecapScenesSchema>;
