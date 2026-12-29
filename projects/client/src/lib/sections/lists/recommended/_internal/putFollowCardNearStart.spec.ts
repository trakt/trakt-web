import { describe, expect, it } from 'vitest';
import { putFollowCardNearStart } from './putFollowCardNearStart.ts';
import type { ComingSoonEntry } from './putFollowedFirst.ts';

const recommended = { key: 'recommended' } as ComingSoonEntry;
const followed = {
  key: 'followed',
  followedPeople: [{ name: 'Danny Boyle' }],
} as ComingSoonEntry;

const toKeys = (entries: ComingSoonEntry[]) =>
  putFollowCardNearStart(entries).map(({ key }) => key);

describe('util: putFollowCardNearStart', () => {
  it('should put the card between followed and recommended titles', () => {
    expect(toKeys([followed, recommended])).toEqual([
      followed.key,
      'follow-cast-crew',
      recommended.key,
    ]);
  });

  it('should keep the card in third place with many followed titles', () => {
    const many = ['a', 'b', 'c', 'd'].map((key) => ({ ...followed, key }));

    expect(toKeys([...many, recommended])).toEqual([
      'a',
      'b',
      'follow-cast-crew',
      'c',
      'd',
      recommended.key,
    ]);
  });

  it('should put the card first without followed titles', () => {
    expect(toKeys([recommended])).toEqual([
      'follow-cast-crew',
      recommended.key,
    ]);
  });

  it('should show only the card without titles', () => {
    expect(toKeys([])).toEqual(['follow-cast-crew']);
  });
});
