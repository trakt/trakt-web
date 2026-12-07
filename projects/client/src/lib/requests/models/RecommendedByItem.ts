import { MediaTypeSchema } from '$lib/requests/models/MediaType.ts';
import { RecommendedBySchema } from '$lib/requests/models/RecommendedBy.ts';
import { z } from 'zod';

export const RecommendedByItemSchema = RecommendedBySchema.extend({
  type: MediaTypeSchema,
  id: z.number(),
});

export type RecommendedByItem = z.infer<typeof RecommendedByItemSchema>;
