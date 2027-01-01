import type { LoreSpoiler } from './LoreSpoiler.ts';
import type { LoreWatch } from './LoreWatch.ts';
import { toRevealSeason } from './toRevealSeason.ts';

export function isLoreOpen(spoiler: LoreSpoiler, watch: LoreWatch) {
  if (spoiler.reveals === 'nothing') return true;
  if (watch.type === 'movie') return watch.hasWatched;

  const season = toRevealSeason(spoiler, watch);

  return season !== null && watch.finishedSeasons.has(season);
}
