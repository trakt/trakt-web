import * as m from '$lib/features/i18n/messages.ts';
import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';
import type { LoreWatch } from './LoreWatch.ts';
import { toClosedLoreName } from './toClosedLoreName.ts';

function toNote(chapter: LoreV2Chapter, watch: LoreWatch) {
  if (chapter.reveals === 'beyond') return m.header_lore_beyond();

  return watch.type === 'show' ? toClosedLoreName(chapter, watch) : null;
}

export function toHiddenLoreGroups(
  hidden: ReadonlyArray<LoreV2Chapter>,
  watch: LoreWatch,
) {
  const notes = [...new Set(hidden.map((chapter) => toNote(chapter, watch)))];

  return notes.flatMap((note) => {
    const group = hidden.filter((chapter) => toNote(chapter, watch) === note);

    return [false, true]
      .map((isLocked) => ({
        note,
        isLocked,
        keys: group
          .filter((chapter) => chapter.isLocked === isLocked)
          .map(({ key }) => key),
      }))
      .filter(({ keys }) => keys.length > 0);
  });
}
