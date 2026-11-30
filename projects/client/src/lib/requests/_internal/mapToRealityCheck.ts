import { toRelativeMarkdownLinks } from '$lib/utils/markdown/toRelativeMarkdownLinks.ts';
import type {
  RealityCheck,
  RealityCheckDetail,
} from '../models/RealityCheck.ts';
import type { RealityCheckResponse } from '../models/RealityCheckResponse.ts';

const STORY_SUBJECT = 'story';

function mapToDetail(
  response: RealityCheckResponse,
): RealityCheckDetail | null {
  if (response.breakdown === undefined) {
    return null;
  }

  return {
    breakdown: toRelativeMarkdownLinks(response.breakdown),
    claims: (response.claims ?? []).map((claim) => ({
      ...claim,
      about:
        claim.about.trim().toLowerCase() === STORY_SUBJECT
          ? null
          : toRelativeMarkdownLinks(claim.about),
      onScreen: toRelativeMarkdownLinks(claim.onScreen),
      documented: toRelativeMarkdownLinks(claim.documented),
    })),
    characters: (response.characters ?? []).map((character) => ({
      ...character,
      name: toRelativeMarkdownLinks(character.name),
      note: toRelativeMarkdownLinks(character.note),
    })),
    timeline: toRelativeMarkdownLinks(response.timeline ?? ''),
    leftOut: (response.leftOut ?? []).map((text) =>
      toRelativeMarkdownLinks(text),
    ),
  };
}

export function mapToRealityCheck(
  response?: RealityCheckResponse,
): RealityCheck | Nil {
  if (!response?.applicable) {
    return null;
  }

  return {
    verdict: response.verdict,
    story: response.story,
    protagonists: response.protagonists.map((protagonist) => ({
      ...protagonist,
      name: toRelativeMarkdownLinks(protagonist.name),
    })),
    summary: toRelativeMarkdownLinks(response.summary),
    detail: mapToDetail(response),
  };
}
