import { z } from 'zod';
import { YirPersonaResultSchema } from './YirPersonaResult.ts';

export const YirPersonaStateSchema = z.object({
  persona: YirPersonaResultSchema.nullable(),
  isPreparing: z.boolean(),
  isRetryable: z.boolean(),
  isYearOpen: z.boolean(),
  hasNoPlays: z.boolean(),
});

export type YirPersonaState = z.infer<typeof YirPersonaStateSchema>;
