import { z } from 'zod';
import { YirDetailSchema } from './YirDetail.ts';

export const ReviewDetailStateSchema = z.object({
  detail: YirDetailSchema.nullable(),
  isPreparing: z.boolean(),
});

export type ReviewDetailState = z.infer<typeof ReviewDetailStateSchema>;
