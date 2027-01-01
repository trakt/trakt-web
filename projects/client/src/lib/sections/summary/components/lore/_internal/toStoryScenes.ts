import type { LoreV2StoryCard } from '$lib/requests/models/LoreV2.ts';
import type { LoreStoryScene } from './LoreStoryScene.ts';

// A card without its own picture keeps the one before it on screen.
export function toStoryScenes(
  cards: ReadonlyArray<LoreV2StoryCard>,
  cover: HttpsUrl,
): LoreStoryScene[] {
  return cards.reduce<LoreStoryScene[]>((scenes, { key, picture }) => {
    const previous = scenes.at(-1);
    const scene = picture
      ? { ...picture, key }
      : (previous ?? {
          key,
          url: cover,
          focus: 50,
          isGenerated: false,
        });

    return [...scenes, scene];
  }, []);
}
