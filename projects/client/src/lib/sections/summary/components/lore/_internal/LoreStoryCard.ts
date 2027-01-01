import type {
  LoreV2Chapter,
  LoreV2Entry,
} from '$lib/requests/models/LoreV2.ts';

export type LoreStoryCard =
  | { kind: 'intro'; key: string; chapter: LoreV2Chapter }
  | { kind: 'entry'; key: string; entry: LoreV2Entry }
  | { kind: 'next'; key: string; chapter: LoreV2Chapter }
  | { kind: 'end'; key: string };
