import { toRelativeMarkdownLinks } from '$lib/utils/markdown/toRelativeMarkdownLinks.ts';
import { prependHttps } from '$lib/utils/url/prependHttps.ts';
import type { SeasonRecap } from '../models/SeasonRecap.ts';
import type { SeasonRecapResponse } from '../models/SeasonRecapResponse.ts';
import { mapToRecapLine } from './mapToRecapLine.ts';
import { toRecapChapters } from './toRecapChapters.ts';
import { toRecapScenes } from './toRecapScenes.ts';

export function mapToSeasonRecap(
  response?: SeasonRecapResponse,
): SeasonRecap | null {
  if (!response) {
    return null;
  }

  return {
    season: response.season,
    summary: toRelativeMarkdownLinks(response.recap),
    keyPoints: response.keyPoints.map((text) => toRelativeMarkdownLinks(text)),
    lines: response.whereThingsStand.map(mapToRecapLine),
    attribution: prependHttps(response.attribution) ?? null,
    chapters: toRecapChapters(response.expanded).map((chapter) => ({
      ...chapter,
      body: toRelativeMarkdownLinks(chapter.body),
    })),
    hasStory: response.hasStory ?? Boolean(response.storySegment?.trim()),
    scenes: toRecapScenes(response),
  };
}
