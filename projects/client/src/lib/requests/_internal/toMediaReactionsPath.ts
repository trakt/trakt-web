import type { MediaType } from '$lib/requests/models/MediaType.ts';
import { toPathValue } from './toPathValue.ts';

export function toMediaReactionsPath(type: MediaType, slug: string) {
  return `/v3/${type}s/${toPathValue(slug)}/reactions`;
}
