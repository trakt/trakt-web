import { z } from 'zod';

export const HistoryShareTogglesSchema = z.object({
  showRating: z.boolean(),
  showReview: z.boolean(),
  showDate: z.boolean(),
  showRewatch: z.boolean(),
  showNote: z.boolean(),
});

export type HistoryShareToggles = z.infer<typeof HistoryShareTogglesSchema>;
