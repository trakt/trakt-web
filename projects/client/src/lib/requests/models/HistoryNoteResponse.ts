import { z } from 'zod';

export const HistoryNoteResponseSchema = z.object({
  attached_to: z.object({
    type: z.string(),
    id: z.number(),
  }),
  note: z.object({
    id: z.number(),
    notes: z.string(),
    created_at: z.string(),
    updated_at: z.string(),
  }),
});

export type HistoryNoteResponse = z.infer<typeof HistoryNoteResponseSchema>;
