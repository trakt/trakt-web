import { z } from 'zod';
import { PersonSummarySchema } from './PersonSummary.ts';

export const FollowedPersonSchema = z.object({
  key: z.string(),
  person: PersonSummarySchema,
  followedAt: z.date(),
});

export type FollowedPerson = z.infer<typeof FollowedPersonSchema>;
