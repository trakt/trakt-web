import type { LoreV2StoryCard } from '$lib/requests/models/LoreV2.ts';
import { describe, expect, it } from 'vitest';
import { toStoryScenes } from './toStoryScenes.ts';

const COVER = 'https://example.com/cover.jpg' as HttpsUrl;

const card = (key: string, hasPicture: boolean): LoreV2StoryCard => ({
  key,
  reveals: 'nothing',
  season: null,
  text: key,
  chapterKey: null,
  picture: hasPicture
    ? {
        url: `https://example.com/${key}.webp` as HttpsUrl,
        focus: 30,
        isGenerated: true,
      }
    : null,
});

const toKeys = (cards: LoreV2StoryCard[]) =>
  toStoryScenes(cards, COVER).map(({ key }) => key);

describe('toStoryScenes', () => {
  it('should keep the picture before it on a card without one', () => {
    expect(
      toKeys([card('a', true), card('b', false), card('c', true)]),
    ).toEqual(['a', 'a', 'c']);
  });

  it('should open on the cover until the first picture', () => {
    const scenes = toStoryScenes([card('a', false), card('b', true)], COVER);

    expect(scenes.at(0)?.url).toBe(COVER);
    expect(scenes.at(1)?.key).toBe('b');
  });
});
