import { z } from 'zod';
import { RecapLineResponseSchema } from './RecapLineResponse.ts';
import { RecapStillSchema } from './RecapStill.ts';

export const SeasonRecapResponseSchema = z.object({
  season: z.number(),
  recap: z.string(),
  keyPoints: z.array(z.string()),
  whereThingsStand: z.array(RecapLineResponseSchema),
  attribution: z.string().nullish(),
  expanded: z.string().nullish(),
  storySegment: z.string().nullish(),
  hasStory: z.boolean().nullish(),
  scenes: z
    .object({
      moments: z.array(
        z.object({
          point: z.number(),
          episode: z
            .object({ number: z.number(), title: z.string() })
            .nullish(),
          still: RecapStillSchema.nullish(),
        }),
      ),
      standings: z.array(
        z.object({
          lines: z.array(z.number()),
          about: z.string().nullish(),
          still: RecapStillSchema.nullish(),
        }),
      ),
    })
    .nullish(),
});

export type SeasonRecapResponse = z.infer<typeof SeasonRecapResponseSchema>;
