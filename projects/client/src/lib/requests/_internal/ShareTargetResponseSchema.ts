import { z } from 'zod';

const IdsSchema = z.object({
  trakt: z.number(),
  slug: z.string().nullish(),
});

const ShowRefSchema = z.object({
  title: z.string().nullish(),
  ids: IdsSchema,
});

export const ShareTargetResponseSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('movie'),
    movie: z.object({
      title: z.string().nullish(),
      year: z.number().nullish(),
      ids: IdsSchema,
    }),
  }),
  z.object({
    type: z.literal('show'),
    show: z.object({
      title: z.string().nullish(),
      year: z.number().nullish(),
      ids: IdsSchema,
    }),
  }),
  z.object({
    type: z.literal('season'),
    season: z.object({
      number: z.number().nullish(),
      show: ShowRefSchema,
    }),
  }),
  z.object({
    type: z.literal('episode'),
    episode: z.object({
      season: z.number(),
      number: z.number(),
      title: z.string().nullish(),
      show: ShowRefSchema,
    }),
  }),
  z.object({
    type: z.literal('person'),
    person: z.object({
      name: z.string().nullish(),
      ids: IdsSchema,
    }),
  }),
  z.object({
    type: z.literal('list'),
    list: z.object({
      name: z.string().nullish(),
      ids: IdsSchema,
      user: z
        .object({ ids: z.object({ slug: z.string().nullish() }) })
        .nullish(),
    }),
  }),
]);

export type ShareTargetResponse = z.infer<typeof ShareTargetResponseSchema>;
