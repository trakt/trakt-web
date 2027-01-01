import type {
  LoreV2,
  LoreV2Chapter,
  LoreV2StoryCard,
} from '$lib/requests/models/LoreV2.ts';
import { describe, expect, it } from 'vitest';
import type { LoreWatch } from './LoreWatch.ts';
import { toChapterPictures } from './toChapterPictures.ts';

const chapter = (props: Partial<LoreV2Chapter>): LoreV2Chapter => ({
  key: 'chapter-0',
  title: 'Topic',
  teaser: null,
  reveals: 'nothing',
  season: null,
  form: 'notes',
  entries: [],
  entryCount: 0,
  isLocked: false,
  ...props,
});

const card = (
  key: string,
  props: Partial<LoreV2StoryCard> = {},
): LoreV2StoryCard => ({
  key,
  reveals: 'nothing',
  season: null,
  text: '',
  chapterKey: null,
  picture: {
    url: `https://media.trakt.tv/${key}.webp`,
    focus: 50,
    isGenerated: false,
  },
  ...props,
});

const MOVIE: LoreWatch = {
  type: 'movie',
  hasWatched: true,
  finishedSeasons: new Set(),
  lastSeason: null,
};

const toShow = (finished: number[]): LoreWatch => ({
  type: 'show',
  hasWatched: finished.length > 0,
  finishedSeasons: new Set(finished),
  lastSeason: 3,
});

const keysFor = (
  chapters: LoreV2Chapter[],
  cards: LoreV2StoryCard[] | null,
  watch: LoreWatch = MOVIE,
) => {
  const lore: LoreV2 = {
    openingLine: null,
    source: null,
    watchFor: [],
    chapters,
    attribution: null,
    story: cards && { cards, cardCount: cards.length },
  };
  return Object.fromEntries(
    [...toChapterPictures(lore, watch)].map(([key, pictures]) => [
      key,
      pictures.map((picture) => picture.key),
    ]),
  );
};

describe('toChapterPictures', () => {
  it('is empty without a story', () => {
    expect(keysFor([chapter({})], null)).toEqual({});
  });

  it('uses every picture of the cards that rest on the chapter', () => {
    expect(
      keysFor(
        [chapter({})],
        [
          card('a', { chapterKey: 'chapter-0' }),
          card('b'),
          card('c', { chapterKey: 'chapter-0' }),
        ],
      ),
    ).toEqual({ 'chapter-0': ['a', 'c'] });
  });

  it('matches an unlinked chapter to the card that shares its words', () => {
    expect(
      keysFor(
        [chapter({ title: 'Lanterns along the harbour' })],
        [
          card('a', { text: 'A train leaves the city.' }),
          card('b', { text: 'The harbour glows with paper lanterns.' }),
        ],
      ),
    ).toEqual({ 'chapter-0': ['b'] });
  });

  it('gives each remaining chapter a picture of its own', () => {
    expect(
      keysFor(
        [chapter({}), chapter({ key: 'chapter-1' })],
        [card('a'), card('b')],
      ),
    ).toEqual({ 'chapter-0': ['a'], 'chapter-1': ['b'] });
  });

  it('adds a leftover picture to the chapter it matches', () => {
    expect(
      keysFor(
        [
          chapter({ title: 'Lanterns along the harbour' }),
          chapter({ key: 'chapter-1' }),
        ],
        [
          card('a', { text: 'The harbour glows with paper lanterns.' }),
          card('b', { text: 'A train leaves the city.' }),
          card('c', { text: 'Boats carry lanterns into the harbour.' }),
        ],
      ),
    ).toEqual({ 'chapter-0': ['a', 'c'], 'chapter-1': ['b'] });
  });

  it('never shows a story picture on a chapter without spoilers', () => {
    expect(
      keysFor(
        [chapter({})],
        [card('a', { reveals: 'story', chapterKey: 'chapter-0' })],
      ),
    ).toEqual({});
  });

  it('only shows a season picture when that season is finished', () => {
    const chapters = [chapter({ reveals: 'story', season: 2 })];
    const from = (season: number | null) => [
      card('a', { reveals: 'story', season }),
    ];

    expect(keysFor(chapters, from(1), toShow([2]))).toEqual({});
    expect(keysFor(chapters, from(3), toShow([2]))).toEqual({});
    expect(keysFor(chapters, from(null), toShow([2]))).toEqual({});
    expect(keysFor(chapters, from(1), toShow([1, 2]))).toEqual({
      'chapter-0': ['a'],
    });
  });

  it('shows a picture of the same season on a topic opened early', () => {
    expect(
      keysFor(
        [chapter({ reveals: 'story', season: 2 })],
        [card('a', { reveals: 'story', season: 2 })],
        toShow([]),
      ),
    ).toEqual({ 'chapter-0': ['a'] });
  });

  it('skips cards without a picture', () => {
    expect(
      keysFor(
        [chapter({})],
        [card('a', { chapterKey: 'chapter-0', picture: null })],
      ),
    ).toEqual({});
  });
});
