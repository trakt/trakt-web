import type { RecapScenes } from '../models/RecapScenes.ts';
import type { SeasonRecapResponse } from '../models/SeasonRecapResponse.ts';
import { toRecapMoments } from './toRecapMoments.ts';
import { toRecapStandings } from './toRecapStandings.ts';

type RecapScenesSource = Pick<
  SeasonRecapResponse,
  'season' | 'keyPoints' | 'whereThingsStand' | 'scenes'
>;

export function toRecapScenes(source: RecapScenesSource): RecapScenes | null {
  const hasPictures = source.scenes?.moments.some(({ still }) => still);
  if (!hasPictures) return null;

  return {
    season: source.season,
    moments: toRecapMoments(source),
    standings: toRecapStandings(source),
  };
}
