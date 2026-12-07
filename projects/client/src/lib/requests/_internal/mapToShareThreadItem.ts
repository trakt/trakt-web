import type { ShareTarget } from '$lib/requests/models/ShareTarget.ts';
import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';
import { z } from 'zod';

const IdsSchema = z.object({
  trakt: z.number(),
  slug: z.string().nullish(),
});

const ShowRefSchema = z.object({
  title: z.string().nullish(),
  ids: IdsSchema,
});

const BaseSchema = z.object({
  direction: z.enum(['sent', 'received']),
  sent_at: z.string().nullable(),
  opened_at: z.string().nullable(),
});

export const ShareThreadItemResponseSchema = z.discriminatedUnion('type', [
  BaseSchema.extend({
    type: z.literal('movie'),
    movie: z.object({
      title: z.string().nullish(),
      year: z.number().nullish(),
      ids: IdsSchema,
    }),
  }),
  BaseSchema.extend({
    type: z.literal('show'),
    show: z.object({
      title: z.string().nullish(),
      year: z.number().nullish(),
      ids: IdsSchema,
    }),
  }),
  BaseSchema.extend({
    type: z.literal('season'),
    season: z.object({
      number: z.number().nullish(),
      show: ShowRefSchema,
    }),
  }),
  BaseSchema.extend({
    type: z.literal('episode'),
    episode: z.object({
      season: z.number(),
      number: z.number(),
      title: z.string().nullish(),
      show: ShowRefSchema,
    }),
  }),
  BaseSchema.extend({
    type: z.literal('person'),
    person: z.object({
      name: z.string().nullish(),
      ids: IdsSchema,
    }),
  }),
  BaseSchema.extend({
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

type ShareThreadItemResponse = z.infer<typeof ShareThreadItemResponseSchema>;

type Ids = z.infer<typeof IdsSchema>;

const toSlug = ({ trakt, slug }: Ids) => slug ?? String(trakt);

function toShowRef({ title, ids }: z.infer<typeof ShowRefSchema>) {
  return { id: ids.trakt, slug: toSlug(ids), title: title ?? null };
}

function toMediaTarget(
  type: 'movie' | 'show',
  {
    title,
    year,
    ids,
  }: { title?: string | null; year?: number | null; ids: Ids },
): ShareTarget {
  return {
    type,
    id: ids.trakt,
    slug: toSlug(ids),
    title: title ?? null,
    year: year ?? null,
  };
}

function toTarget(response: ShareThreadItemResponse): ShareTarget {
  switch (response.type) {
    case 'movie':
      return toMediaTarget('movie', response.movie);
    case 'show':
      return toMediaTarget('show', response.show);
    case 'season':
      return {
        type: 'season',
        show: toShowRef(response.season.show),
        number: response.season.number ?? null,
      };
    case 'episode':
      return {
        type: 'episode',
        show: toShowRef(response.episode.show),
        season: response.episode.season,
        number: response.episode.number,
        title: response.episode.title ?? null,
      };
    case 'person':
      return {
        type: 'person',
        id: response.person.ids.trakt,
        slug: toSlug(response.person.ids),
        name: response.person.name ?? null,
      };
    case 'list':
      return {
        type: 'list',
        id: response.list.ids.trakt,
        slug: toSlug(response.list.ids),
        ownerSlug: response.list.user?.ids.slug ?? null,
        name: response.list.name ?? null,
      };
  }
}

function toTargetKey(target: ShareTarget): string {
  switch (target.type) {
    case 'season':
      return `season-${target.show.id}-${target.number}`;
    case 'episode':
      return `episode-${target.show.id}-${target.season}-${target.number}`;
    default:
      return `${target.type}-${target.id}`;
  }
}

const toDate = (value: string | null) => (value ? new Date(value) : null);

type ShareThreadItemEntry = Omit<ShareThreadItem, 'shareCode'>;

export function mapToShareThreadItem(
  response: ShareThreadItemResponse,
): ShareThreadItemEntry {
  const target = toTarget(response);

  return {
    key: `${response.direction}-${toTargetKey(target)}`,
    direction: response.direction,
    sentAt: toDate(response.sent_at),
    openedAt: toDate(response.opened_at),
    target,
  };
}
