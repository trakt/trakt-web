import { z } from 'zod';
import { MovieEntrySchema } from './MovieEntry.ts';
import { PersonSummarySchema } from './PersonSummary.ts';
import { ShowEntrySchema } from './ShowEntry.ts';

const followedPeople = z.array(PersonSummarySchema).optional();

export const ComingSoonMovieSchema = MovieEntrySchema.extend({
  followedPeople,
});
export const ComingSoonShowSchema = ShowEntrySchema.extend({ followedPeople });

export type ComingSoonEntry =
  | z.infer<typeof ComingSoonMovieSchema>
  | z.infer<typeof ComingSoonShowSchema>;
