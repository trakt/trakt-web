import * as m from '$lib/features/i18n/messages.ts';

export function reasonFor(watched: ReadonlyArray<string>) {
  const [first = '', ...others] = watched;

  return others.length === 0
    ? m.list_caption_collection_because_you_watched({ title: first })
    : m.list_caption_collection_because_you_watched_and_more({
        title: first,
        count: others.length,
      });
}
