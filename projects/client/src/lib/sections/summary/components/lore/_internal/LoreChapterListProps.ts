import type { LoreV2 } from '$lib/requests/models/LoreV2.ts';
import type { Snippet } from 'svelte';
import type { LoreChapterPictures } from './LoreChapterPictures.ts';
import type { LoreWatch } from './LoreWatch.ts';
import type { toLoreSections } from './toLoreSections.ts';

export type LoreChapterListProps = {
  lore: LoreV2;
  sections: ReturnType<typeof toLoreSections>;
  watch: LoreWatch;
  image: HttpsUrl;
  pictures: LoreChapterPictures;
  revealed: ReadonlySet<string>;
  focusKey: string | undefined;
  realityLink:
    | { href: string; noscroll: boolean; replacestate: boolean }
    | undefined;
  earlierTitles: Snippet | undefined;
  onSelect: (key: string) => void;
  onReveal: (keys: ReadonlyArray<string>) => void;
  onRevealWatchFor: (key: string) => void;
};
