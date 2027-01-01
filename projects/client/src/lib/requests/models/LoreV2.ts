import { z } from 'zod';
import { HttpsUrlSchema } from './HttpsUrlSchema.ts';
import { LoreV2SourceSchema } from './LoreV2Source.ts';

const LoreV2EntrySchema = z.object({
  key: z.string(),
  title: z.string(),
  text: z.string(),
  inSource: z.string().nullable(),
  when: z.string().nullable(),
});

const LoreV2ChapterSchema = z.object({
  key: z.string(),
  title: z.string(),
  teaser: z.string().nullable(),
  reveals: z.enum(['nothing', 'story', 'beyond']),
  season: z.number().nullable(),
  form: z.enum(['notes', 'compare', 'timeline', 'readings']),
  entries: z.array(LoreV2EntrySchema),
  entryCount: z.number(),
  isLocked: z.boolean(),
});

const LoreV2WatchForSchema = z.object({
  key: z.string(),
  title: z.string(),
  before: z.string(),
  after: z.string(),
  season: z.number().nullable(),
});

const LoreV2StorySchema = z.object({
  cards: z.array(
    z.object({
      key: z.string(),
      reveals: z.enum(['nothing', 'story']),
      season: z.number().nullable(),
      text: z.string(),
      chapterKey: z.string().nullable(),
      picture: z
        .object({
          url: HttpsUrlSchema,
          focus: z.number(),
          isGenerated: z.boolean(),
        })
        .nullable(),
    }),
  ),
  cardCount: z.number(),
});

export const LoreV2Schema = z.object({
  openingLine: z.string().nullable(),
  source: LoreV2SourceSchema.nullable(),
  watchFor: z.array(LoreV2WatchForSchema),
  chapters: z.array(LoreV2ChapterSchema),
  attribution: HttpsUrlSchema.nullable(),
  story: LoreV2StorySchema.nullable(),
});

export type LoreV2 = z.infer<typeof LoreV2Schema>;
export type LoreV2Chapter = LoreV2['chapters'][number];
export type LoreV2Entry = LoreV2Chapter['entries'][number];
export type LoreV2WatchFor = LoreV2['watchFor'][number];
export type LoreV2Story = NonNullable<LoreV2['story']>;
export type LoreV2StoryCard = LoreV2Story['cards'][number];
