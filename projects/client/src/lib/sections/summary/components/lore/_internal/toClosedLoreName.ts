import * as m from '$lib/features/i18n/messages.ts';
import type { LoreSpoiler } from './LoreSpoiler.ts';
import type { LoreWatch } from './LoreWatch.ts';
import { toRevealSeason } from './toRevealSeason.ts';

export function toClosedLoreName(spoiler: LoreSpoiler, watch: LoreWatch) {
  const season = watch.type === 'show' ? toRevealSeason(spoiler, watch) : null;

  return season === null
    ? m.text_lore_after_you_watch()
    : m.text_lore_after_season({ season });
}
