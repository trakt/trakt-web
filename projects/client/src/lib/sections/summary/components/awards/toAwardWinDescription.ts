import type { PersonAwardWin } from './models/PersonAwardWin.ts';
import { toAwardName } from './_internal/toAwardName.ts';

/**
 * A winner's role line. The award tag beside it names the ceremony, so wins
 * at one ceremony list only their categories ("Best Original Song"); wins
 * across ceremonies name each one ("Best Original Song · Oscar, ...").
 */
export function toAwardWinDescription(win: PersonAwardWin): string {
  const ceremonies = new Set(win.wins.map(({ ceremony }) => ceremony));
  const isOneCeremony = ceremonies.size === 1;

  return win.wins
    .map(({ category, ceremony }) =>
      isOneCeremony
        ? category
        : `${category} · ${toAwardName({ ceremony, count: 1 })}`,
    )
    .join(', ');
}
