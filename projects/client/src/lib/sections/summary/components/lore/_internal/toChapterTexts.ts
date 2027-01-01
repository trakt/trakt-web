import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';

export function toChapterTexts({ entries }: Pick<LoreV2Chapter, 'entries'>) {
  return entries.flatMap(({ title, text, inSource }) => [
    title,
    text,
    inSource ?? '',
  ]);
}
