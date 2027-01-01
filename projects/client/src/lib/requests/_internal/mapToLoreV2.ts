import { prependHttps } from '$lib/utils/url/prependHttps.ts';
import type { LoreV2, LoreV2Story } from '../models/LoreV2.ts';
import type { LoreV2Response } from '../models/LoreV2Response.ts';

const toChapterKey = (index: number) => `chapter-${index}`;

function mapToStory({ story, chapters }: LoreV2Response): LoreV2Story | null {
  if (!story || story.cards.length === 0) {
    return null;
  }

  const shown = chapters.filter((chapter) => chapter !== null);
  const findChapterKey = (position?: number | null) => {
    const chapter = chapters[position ?? -1];
    return chapter ? toChapterKey(shown.indexOf(chapter)) : null;
  };

  return {
    cards: story.cards.map(
      ({ reveals, season, text, chapter, picture }, index) => ({
        key: `card-${index}`,
        reveals,
        season: season ?? null,
        text,
        chapterKey: findChapterKey(chapter),
        picture: picture
          ? {
              url: prependHttps(picture.url),
              focus: picture.focus,
              isGenerated: picture.generated,
            }
          : null,
      }),
    ),
    cardCount: story.cardCount,
  };
}

export function mapToLoreV2(response?: LoreV2Response): LoreV2 | null {
  if (!response) {
    return null;
  }

  const chapters = response.chapters.filter((chapter) => chapter !== null);

  if (chapters.length === 0 && response.watchFor.length === 0) {
    return null;
  }

  return {
    openingLine: response.openingLine,
    source: response.source ?? null,
    watchFor: response.watchFor.map((item, index) => ({
      ...item,
      key: `watch-${index}`,
      season: item.season ?? null,
    })),
    chapters: chapters.map(
      ({ locked, entries, season, ...chapter }, index) => ({
        ...chapter,
        key: toChapterKey(index),
        season: season ?? null,
        isLocked: locked,
        entries: entries.map((entry, entryIndex) => ({
          key: `entry-${entryIndex}`,
          title: entry.title,
          text: entry.text,
          inSource: entry.inSource ?? null,
          when: entry.when ?? null,
        })),
      }),
    ),
    attribution: prependHttps(response.attribution) ?? null,
    story: mapToStory(response),
  };
}
