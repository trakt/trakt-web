import { z } from 'zod';

export const HistoryNoteSchema = z.object({
  id: z.number(),
  historyId: z.number(),
  notes: z.string(),
  updatedAt: z.date(),
});

export type HistoryNote = z.infer<typeof HistoryNoteSchema>;
