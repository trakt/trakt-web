import { z } from 'zod';

export const YirBannerRecordSchema = z.object({
  splashSeenAt: z.number().nullish(),
  bannerDismissedAt: z.number().nullish(),
});

export type YirBannerRecord = z.infer<typeof YirBannerRecordSchema>;
