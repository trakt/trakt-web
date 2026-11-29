import type { z } from 'zod';
import { LoreMovieResponseSchema } from './LoreMovieResponse.ts';

export const LoreShowResponseSchema = LoreMovieResponseSchema;

export type LoreShowResponse = z.infer<typeof LoreShowResponseSchema>;
