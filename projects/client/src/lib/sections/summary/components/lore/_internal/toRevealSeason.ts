import type { LoreSpoiler } from './LoreSpoiler.ts';
import type { LoreWatch } from './LoreWatch.ts';

export function toRevealSeason(
  { reveals, season }: LoreSpoiler,
  { lastSeason }: LoreWatch,
) {
  if (reveals === 'beyond') return lastSeason;

  return season ?? lastSeason;
}
