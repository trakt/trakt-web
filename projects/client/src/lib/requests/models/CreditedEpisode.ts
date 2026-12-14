import { z } from 'zod';
import { EpisodeEntrySchema } from './EpisodeEntry.ts';

/** An episode a person is credited on, with their role in it. */
export const CreditedEpisodeSchema = z.object({
  key: z.string(),
  episode: EpisodeEntrySchema,
  characters: z.array(z.string()),
  jobs: z.record(z.string(), z.array(z.string())),
});

export type CreditedEpisode = z.infer<typeof CreditedEpisodeSchema>;
