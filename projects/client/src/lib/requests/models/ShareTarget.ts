import { z } from 'zod';

const ShowRefSchema = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string().nullable(),
});

export const ShareTargetSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.enum(['movie', 'show']),
    id: z.number(),
    slug: z.string(),
    title: z.string().nullable(),
    year: z.number().nullable(),
  }),
  z.object({
    type: z.literal('season'),
    show: ShowRefSchema,
    number: z.number().nullable(),
  }),
  z.object({
    type: z.literal('episode'),
    show: ShowRefSchema,
    season: z.number(),
    number: z.number(),
    title: z.string().nullable(),
  }),
  z.object({
    type: z.literal('person'),
    id: z.number(),
    slug: z.string(),
    name: z.string().nullable(),
  }),
  z.object({
    type: z.literal('list'),
    id: z.number(),
    slug: z.string(),
    ownerSlug: z.string().nullable(),
    name: z.string().nullable(),
  }),
]);

export type ShareTarget = z.infer<typeof ShareTargetSchema>;
