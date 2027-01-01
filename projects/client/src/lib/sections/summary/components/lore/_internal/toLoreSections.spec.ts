import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';
import { describe, expect, it } from 'vitest';
import { toLoreSections } from './toLoreSections.ts';

const chapter = (
  key: string,
  reveals: LoreV2Chapter['reveals'],
  form: LoreV2Chapter['form'] = 'notes',
): LoreV2Chapter => ({
  key,
  title: key,
  teaser: null,
  reveals,
  season: null,
  form,
  entries: [],
  entryCount: 2,
  isLocked: false,
});

const chapters = [
  chapter('ending', 'story'),
  chapter('world', 'nothing'),
  chapter('sequel', 'beyond'),
  chapter('book', 'story', 'compare'),
];

const sections = (hasWatched: boolean, isCompareHidden = false) =>
  toLoreSections({
    chapters,
    watch: {
      type: 'movie',
      hasWatched,
      finishedSeasons: new Set(),
      lastSeason: null,
    },
    isCompareHidden,
  });

const keys = (items: ReadonlyArray<LoreV2Chapter>) =>
  items.map(({ key }) => key);

describe('toLoreSections', () => {
  it('should split chapters by whether they are safe before watching', () => {
    const { before, after, open } = sections(false);

    expect(keys(before)).toEqual(['world']);
    expect(keys(after)).toEqual(['ending', 'book', 'sequel']);
    expect(keys(open)).toEqual(['world']);
  });

  it('should read on in the order of the list', () => {
    expect(keys(sections(false).ordered)).toEqual([
      'world',
      'ending',
      'book',
      'sequel',
    ]);
    expect(keys(sections(true).ordered)).toEqual([
      'ending',
      'book',
      'sequel',
      'world',
    ]);
  });

  it('should leave out the comparison when the reality check has it', () => {
    expect(keys(sections(true, true).ordered)).not.toContain('book');
  });
});
