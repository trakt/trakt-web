import type { z } from 'zod';
import { LoreMovieSchema } from './LoreMovie.ts';

export const LoreShowSchema = LoreMovieSchema;

export type LoreShow = z.infer<typeof LoreShowSchema>;
