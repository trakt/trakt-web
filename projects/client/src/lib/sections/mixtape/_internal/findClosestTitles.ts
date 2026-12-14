import { scoreLocalFits } from './scoreLocalFits.ts';

const MAX_CLOSEST = 6;
const LOWEST_SCORE = -1;

export function findClosestTitles({
  candidates,
  vectors,
  ...params
}: Parameters<typeof scoreLocalFits>[0]) {
  return (
    scoreLocalFits({
      ...params,
      candidates: [...new Set(candidates)],
      vectors: { ...vectors, cutoff: LOWEST_SCORE },
    }) ?? []
  ).slice(0, MAX_CLOSEST);
}
