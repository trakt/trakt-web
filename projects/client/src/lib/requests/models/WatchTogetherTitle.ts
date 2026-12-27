import { z } from 'zod';
import { MediaTypeSchema } from './MediaType.ts';
import { MovieEntrySchema } from './MovieEntry.ts';
import { ShowEntrySchema } from './ShowEntry.ts';

export const WatchTogetherTitleSchema = z.object({
  media: z.union([ShowEntrySchema, MovieEntrySchema]),
  onWatchlist: z.array(z.number()),
  lovedBy: z.array(z.number()),
  because: z.array(
    z.object({
      userId: z.number(),
      media: z.object({
        id: z.number(),
        type: MediaTypeSchema,
        title: z.string(),
      }),
    }),
  ),
});
export type WatchTogetherTitle = z.infer<typeof WatchTogetherTitleSchema>;
