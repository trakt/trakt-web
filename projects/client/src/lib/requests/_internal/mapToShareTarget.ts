import type { ShareTarget } from '$lib/requests/models/ShareTarget.ts';
import type { ShareTargetResponse } from './ShareTargetResponseSchema.ts';

type Ids = { trakt: number; slug?: string | null };

const toSlug = ({ trakt, slug }: Ids) => slug ?? String(trakt);

function toShowRef({ title, ids }: { title?: string | null; ids: Ids }) {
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

export function mapToShareTarget(response: ShareTargetResponse): ShareTarget {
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
