import { z } from 'zod';

export const CleanupReasonSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('age'), years: z.number() }),
  z.object({ type: z.literal('rating'), rating: z.number() }),
  z.object({
    type: z.literal('ended'),
    status: z.enum(['ended', 'canceled']),
    seasons: z.number(),
  }),
  z.object({ type: z.literal('runtime'), minutes: z.number() }),
  z.object({ type: z.literal('taste') }),
]);

export type CleanupReason = z.infer<typeof CleanupReasonSchema>;
