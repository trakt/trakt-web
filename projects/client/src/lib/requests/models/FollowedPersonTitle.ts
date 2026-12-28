import { z } from 'zod';
import { MovieEntrySchema } from './MovieEntry.ts';
import { PersonSummarySchema } from './PersonSummary.ts';
import { ShowEntrySchema } from './ShowEntry.ts';

export const FollowedPersonTitleSchema = z.object({
  key: z.string(),
  media: z.union([MovieEntrySchema, ShowEntrySchema]),
  people: z.array(PersonSummarySchema),
});

export type FollowedPersonTitle = z.infer<typeof FollowedPersonTitleSchema>;
