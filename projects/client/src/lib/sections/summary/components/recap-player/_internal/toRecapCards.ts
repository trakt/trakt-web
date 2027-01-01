import type { RecapScenes } from '$lib/requests/models/RecapScenes.ts';
import { toReadingSeconds } from '../../_internal/toReadingSeconds.ts';
import type { RecapCard } from './RecapCard.ts';

const TITLE_SECONDS = 3.5;

/**
 * Title card, what happened season by season, then where everyone is at the
 * end of the last season.
 */
export function toRecapCards(recaps: ReadonlyArray<RecapScenes>): RecapCard[] {
  const latest = recaps.at(-1);
  if (!latest) return [];

  const moments = recaps.flatMap((recap) =>
    recap.moments.map(
      (moment, index): RecapCard => ({
        kind: 'moment',
        key: moment.key,
        season: recap.season,
        seconds: toReadingSeconds(moment.text),
        still: moment.still,
        opensSeason: recaps.length > 1 && index === 0,
        moment,
      }),
    ),
  );
  const standings = latest.standings.map(
    (standing, index): RecapCard => ({
      kind: 'standing',
      key: standing.key,
      season: latest.season,
      seconds: toReadingSeconds(`${standing.about ?? ''} ${standing.text}`),
      still: standing.still,
      opensPart: index === 0,
      standing,
    }),
  );
  const title: RecapCard = {
    kind: 'title',
    key: 'recap-title',
    season: latest.season,
    seconds: TITLE_SECONDS,
    still: null,
  };

  return [title, ...moments, ...standings].reduce<RecapCard[]>(
    (cards, card) => [
      ...cards,
      card.kind === 'moment' && !card.still
        ? { ...card, still: cards.at(-1)?.still ?? null }
        : card,
    ],
    [],
  );
}
