import { toPlainText } from '$lib/utils/markdown/toPlainText.ts';
import type { RecapMoment } from '../models/RecapMoment.ts';
import type { SeasonRecapResponse } from '../models/SeasonRecapResponse.ts';

type RecapMomentsSource = Pick<
  SeasonRecapResponse,
  'season' | 'keyPoints' | 'scenes'
>;

export function toRecapMoments({
  season,
  keyPoints,
  scenes,
}: RecapMomentsSource): RecapMoment[] {
  const tagged = scenes?.moments ?? [];
  const untagged = keyPoints
    .map((_, point) => ({ point, episode: null, still: null }))
    .filter(({ point }) => !tagged.some((scene) => scene.point === point));

  return [...tagged, ...untagged].flatMap(({ point, episode, still }) => {
    const text = keyPoints.at(point);
    if (!text) return [];

    return [
      {
        key: `recap-moment-${season}-${point}`,
        text: toPlainText(text),
        episode: episode ?? null,
        still: still ?? null,
      },
    ];
  });
}
