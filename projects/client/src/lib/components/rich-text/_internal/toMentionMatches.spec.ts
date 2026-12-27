import { describe, expect, it } from 'vitest';
import type { RichTextMention } from '../RichTextMention.ts';
import { toMentionMatches } from './toMentionMatches.ts';

const mentions: ReadonlyArray<RichTextMention> = [
  { name: 'Steve Carell', href: 'https://app.trakt.tv/people/steve-carell' },
  { name: 'Steven Yeun', href: 'https://app.trakt.tv/people/steven-yeun' },
  { name: 'Rainn Wilson', href: 'https://app.trakt.tv/people/rainn-wilson' },
];

describe('util: toMentionMatches', () => {
  it('should return the first entries when the query is empty', () => {
    const result = toMentionMatches({ mentions, query: '  ', limit: 2 });

    expect(result.map((mention) => mention.name)).toEqual([
      'Steve Carell',
      'Steven Yeun',
    ]);
  });

  it('should match names regardless of case', () => {
    const result = toMentionMatches({ mentions, query: 'WILS', limit: 5 });

    expect(result.map((mention) => mention.name)).toEqual(['Rainn Wilson']);
  });

  it('should return nothing when no name matches', () => {
    expect(toMentionMatches({ mentions, query: 'zzz', limit: 5 })).toEqual([]);
  });

  it('should match the search text when there is one', () => {
    const jane = {
      name: '@jd_84',
      href: 'https://app.trakt.tv/profile/jd_84',
      searchText: '@jd_84 Jane Doe',
    };

    expect(
      toMentionMatches({ mentions: [jane], query: 'jane d', limit: 5 }),
    ).toEqual([jane]);
  });

  it('should leave room for every group and keep the original order', () => {
    const toGroup = (group: string, count: number) =>
      Array.from({ length: count }, (_, index) => ({
        name: `${group} ${index}`,
        href: `https://app.trakt.tv/${group}/${index}`,
        group,
      }));

    const result = toMentionMatches({
      mentions: [...toGroup('a', 6), ...toGroup('b', 1), ...toGroup('c', 6)],
      query: '',
      limit: 5,
    });

    expect(result.map((mention) => mention.name)).toEqual([
      'a 0',
      'a 1',
      'b 0',
      'c 0',
      'c 1',
    ]);
  });
});
