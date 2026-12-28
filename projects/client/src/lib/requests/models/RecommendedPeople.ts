import { z } from 'zod';
import { PersonSummarySchema } from './PersonSummary.ts';

export const RecommendedPersonSchema = z.object({
  key: z.string(),
  person: PersonSummarySchema,
  role: z.enum(['acting', 'directing', 'making']),
  watchedCount: z.number(),
});

export const RecommendedPeopleSchema = z.object({
  source: z.enum(['taste', 'popular']),
  people: z.array(RecommendedPersonSchema),
});

export type RecommendedPerson = z.infer<typeof RecommendedPersonSchema>;
export type RecommendedPeople = z.infer<typeof RecommendedPeopleSchema>;
