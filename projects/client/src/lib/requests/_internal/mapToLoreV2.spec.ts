import { LoreV2ResponseMock } from '$mocks/data/summary/lore/response/LoreV2ResponseMock.ts';
import { LoreV2StoryMock } from '$mocks/data/summary/lore/response/LoreV2StoryMock.ts';
import { describe, expect, it } from 'vitest';
import { LoreV2ResponseSchema } from '../models/LoreV2Response.ts';
import { LoreV2Schema } from '../models/LoreV2.ts';
import { mapToLoreV2 } from './mapToLoreV2.ts';

const map = (response: unknown) =>
  LoreV2Schema.parse(mapToLoreV2(LoreV2ResponseSchema.parse(response)));

const [first, second] = LoreV2ResponseMock.chapters;

describe('mapToLoreV2', () => {
  it('should key chapters and entries and mark the lock', () => {
    const lore = map(LoreV2ResponseMock);

    expect(lore.chapters.map(({ key }) => key)).toEqual([
      'chapter-0',
      'chapter-1',
    ]);
    expect(lore.chapters.at(0)?.entries.map(({ key }) => key)).toEqual([
      'entry-0',
      'entry-1',
    ]);
    expect(lore.chapters.at(0)?.isLocked).toBe(false);
  });

  it('should accept a missing opening line', () => {
    const lore = map({ ...LoreV2ResponseMock, openingLine: null });

    expect(lore.openingLine).toBeNull();
    expect(lore.chapters).toHaveLength(2);
  });

  it('should keep a chapter without a teaser', () => {
    const lore = map({
      ...LoreV2ResponseMock,
      chapters: [{ ...first, teaser: null }],
    });

    expect(lore.chapters.map(({ title, teaser }) => [title, teaser])).toEqual([
      ['The island', null],
    ]);
  });

  it.each([
    ['form', { form: 'hologram' }],
    ['reveals', { reveals: 'everything' }],
  ])('should drop only a chapter with an unknown %s', (_, unknown) => {
    const lore = map({
      ...LoreV2ResponseMock,
      chapters: [{ ...first, ...unknown }, second],
    });

    expect(lore.chapters.map(({ title }) => title)).toEqual(['The keeper']);
  });

  it('should read an unknown source as no source', () => {
    expect(map({ ...LoreV2ResponseMock, source: 'opera' }).source).toBeNull();
  });

  it('should read a lore with nothing to show as no lore', () => {
    const empty = {
      ...LoreV2ResponseMock,
      watchFor: [],
      chapters: [{ ...first, form: 'hologram' }],
    };

    expect(mapToLoreV2(LoreV2ResponseSchema.parse(empty))).toBeNull();
  });

  it('should read a title without a story as no story', () => {
    expect(map(LoreV2ResponseMock).story).toBeNull();
  });

  it('should key story cards and put pictures on https', () => {
    const { story } = map({ ...LoreV2ResponseMock, story: LoreV2StoryMock });

    expect(story?.cards.map(({ key }) => key)).toEqual([
      'card-0',
      'card-1',
      'card-2',
      'card-3',
    ]);
    expect(story?.cards.at(0)?.picture).toEqual({
      url: 'https://media.trakt.tv/lore/movies/77/rock.webp',
      focus: 30,
      isGenerated: true,
    });
    expect(story?.cards.at(1)?.picture).toBeNull();
  });

  it('should follow a story card to its chapter when an unknown one is dropped', () => {
    const [card] = LoreV2StoryMock.cards;
    const { story } = map({
      ...LoreV2ResponseMock,
      chapters: [{ ...first, form: 'hologram' }, second],
      story: {
        cards: [1, 0, 7, null, undefined].map((chapter) => ({
          ...card,
          chapter,
        })),
        cardCount: 5,
      },
    });

    expect(story?.cards.map(({ chapterKey }) => chapterKey)).toEqual([
      'chapter-0',
      null,
      null,
      null,
      null,
    ]);
  });

  it('should keep the lore when the story cannot be read', () => {
    const lore = map({ ...LoreV2ResponseMock, story: { cards: 'broken' } });

    expect(lore.story).toBeNull();
    expect(lore.chapters).toHaveLength(2);
  });

  it('should map a missing response to no lore', () => {
    expect(mapToLoreV2(undefined)).toBeNull();
  });
});
