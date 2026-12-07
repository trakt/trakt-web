import type { RecommendedByTarget } from '$lib/requests/queries/shares/recommendedByItemsQuery.ts';

export function toRecommendedByKey({ type, id }: RecommendedByTarget) {
  return `${type}:${id}`;
}
