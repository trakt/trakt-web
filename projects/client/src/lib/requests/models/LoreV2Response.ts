import { z } from 'zod';
import { LoreV2SourceSchema } from './LoreV2Source.ts';

const LoreV2ChapterResponseSchema = z.object({
  title: z.string(),
  teaser: z.string().nullable(),
  reveals: z.enum(['nothing', 'story', 'beyond']),
  season: z.number().nullish(),
  form: z.enum(['notes', 'compare', 'timeline', 'readings']),
  entries: z.array(
    z.object({
      title: z.string(),
      text: z.string(),
      inSource: z.string().nullish(),
      when: z.string().nullish(),
    }),
  ),
  entryCount: z.number(),
  locked: z.boolean(),
});

const LoreV2StoryResponseSchema = z.object({
  cards: z.array(
    z.object({
      reveals: z.enum(['nothing', 'story']),
      season: z.number().nullish(),
      text: z.string(),
      chapter: z.number().nullish(),
      picture: z
        .object({
          url: z.string(),
          focus: z.number(),
          generated: z.boolean(),
        })
        .nullish(),
    }),
  ),
  cardCount: z.number(),
});

export const LoreV2ResponseSchema = z.object({
  openingLine: z.string().nullable(),
  source: LoreV2SourceSchema.nullish().catch(null),
  watchFor: z.array(
    z.object({
      title: z.string(),
      before: z.string(),
      after: z.string(),
      season: z.number().nullish(),
    }),
  ),
  chapters: z.array(LoreV2ChapterResponseSchema.nullable().catch(null)),
  attribution: z.string().nullish(),
  story: LoreV2StoryResponseSchema.nullish().catch(null),
});

export type LoreV2Response = z.infer<typeof LoreV2ResponseSchema>;
