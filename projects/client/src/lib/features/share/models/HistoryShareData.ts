import { z } from 'zod';

export const HISTORY_SHARE_LIMITS = {
  title: 200,
  review: 1000,
  note: 500,
  label: 80,
} as const;

const LabelSchema = z.string().max(HISTORY_SHARE_LIMITS.label);

export const HistoryShareDataSchema = z.object({
  kind: z.enum(['movie', 'episode']),
  title: z.string().max(HISTORY_SHARE_LIMITS.title),
  showTitle: z.string().max(HISTORY_SHARE_LIMITS.title).nullish(),
  kickerParts: LabelSchema.array().max(4),
  dateLabel: LabelSchema.nullish(),
  watchedLabel: LabelSchema,
  imageUrl: z.string().nullish(),
  imageKind: z.enum(['backdrop', 'still', 'poster']),
  stars: z.number().int().min(1).max(5).nullish(),
  review: z.string().max(HISTORY_SHARE_LIMITS.review).nullish(),
  reviewIsSpoiler: z.boolean().nullish(),
  note: z.string().max(HISTORY_SHARE_LIMITS.note).nullish(),
  ordinalLabel: LabelSchema.nullish(),
  user: z.object({
    name: z.string().max(HISTORY_SHARE_LIMITS.label),
    avatarUrl: z.string().nullish(),
    tier: z.enum(['free', 'vip', 'pro', 'veteran', 'elite', 'legend']),
  }),
});

export type HistoryShareData = z.infer<typeof HistoryShareDataSchema>;
