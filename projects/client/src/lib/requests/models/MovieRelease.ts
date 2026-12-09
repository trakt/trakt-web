import { z } from 'zod';

export const MovieReleaseSchema = z.object({
  country: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.enum([
    'premiere',
    'limited',
    'theatrical',
    'digital',
    'physical',
    'tv',
  ]),
});

export type MovieRelease = z.infer<typeof MovieReleaseSchema>;
