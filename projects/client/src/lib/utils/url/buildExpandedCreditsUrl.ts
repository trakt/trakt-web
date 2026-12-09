import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import { buildParamString } from './buildParamString.ts';
import { PERSON_CREDITS_PARAMS } from './personCreditsParams.ts';
import { UrlBuilder } from './UrlBuilder.ts';

type BuildExpandedCreditsUrlParams = {
  slug: string;
  type: MediaType;
  position?: CrewPosition;
  params?: URLSearchParams;
};

export function buildExpandedCreditsUrl({
  slug,
  type,
  position,
  params,
}: BuildExpandedCreditsUrlParams) {
  const next = new URLSearchParams(params);
  next.delete(`${type}s`);
  next.set(PERSON_CREDITS_PARAMS.type, type);
  next.set(PERSON_CREDITS_PARAMS.expanded, '1');

  if (position) {
    next.set('movies', position);
    next.set('shows', position);
  }

  return `${UrlBuilder.people(slug)}${buildParamString(Object.fromEntries(next))}`;
}
