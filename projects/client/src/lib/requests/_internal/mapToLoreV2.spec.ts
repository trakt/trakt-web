import { LoreV2ResponseMock } from '$mocks/data/summary/lore/response/LoreV2ResponseMock.ts';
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

  it('should map a missing response to no lore', () => {
    expect(mapToLoreV2(undefined)).toBeNull();
  });
});
