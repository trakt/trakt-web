import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';
import type { LoreStoryCard } from './LoreStoryCard.ts';

export function toStoryCards(
  chapter: LoreV2Chapter,
  next: LoreV2Chapter | undefined,
): LoreStoryCard[] {
  return [
    { kind: 'intro', key: 'intro', chapter },
    ...chapter.entries.map(
      (entry): LoreStoryCard => ({
        kind: 'entry',
        key: entry.key,
        entry,
      }),
    ),
    next
      ? { kind: 'next', key: 'next', chapter: next }
      : { kind: 'end', key: 'end' },
  ];
}
