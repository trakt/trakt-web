import type { Season } from '$lib/requests/models/Season.ts';

const MAX_PILL_SEASONS = 3;

/**
 * Up to three numbered seasons sit as pills beside the label, each a tap
 * away; more than that and a menu earns its place. Specials ride along as a
 * pill but do not count towards the limit.
 */
export function hasSeasonPills(seasons: ReadonlyArray<Season>): boolean {
  const numbered = seasons.filter((season) => season.number > 0).length;

  return numbered > 0 && numbered <= MAX_PILL_SEASONS;
}
