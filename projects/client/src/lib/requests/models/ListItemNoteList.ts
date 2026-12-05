import { z } from 'zod';

export const ListItemNoteListSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('watchlist') }),
  z.object({ type: z.literal('favorites') }),
  z.object({
    type: z.literal('personal'),
    userId: z.string(),
    listId: z.union([z.string(), z.number()]),
  }),
]);

export type ListItemNoteList = z.infer<typeof ListItemNoteListSchema>;
