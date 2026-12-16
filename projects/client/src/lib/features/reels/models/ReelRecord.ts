import { z } from 'zod';

export const ReelRecordSchema = z.object({
  seenAt: z.number().nullish(),
});

export type ReelRecord = z.infer<typeof ReelRecordSchema>;
