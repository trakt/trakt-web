import { z } from 'zod';
import { HttpsUrlSchema } from './HttpsUrlSchema.ts';
import { RecapLineSchema } from './RecapLine.ts';
import { RecapScenesSchema } from './RecapScenes.ts';

export const SeasonRecapSchema = z.object({
  season: z.number(),
  summary: z.string(),
  keyPoints: z.array(z.string()),
  lines: z.array(RecapLineSchema),
  attribution: HttpsUrlSchema.nullable(),
  chapters: z.array(
    z.object({
      key: z.string(),
      title: z.string(),
      body: z.string(),
    }),
  ),
  hasStory: z.boolean(),
  /** Nothing when the season has no pictures yet. */
  scenes: RecapScenesSchema.nullable(),
});

export type SeasonRecap = z.infer<typeof SeasonRecapSchema>;
