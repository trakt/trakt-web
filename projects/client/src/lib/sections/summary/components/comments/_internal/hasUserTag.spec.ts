import { describe, expect, it } from 'vitest';
import { hasUserTag } from './hasUserTag.ts';
import { toUserMentions } from './toUserMentions.ts';
import { UserFollowingMappedMock } from '$mocks/data/users/mapped/UserFollowingMappedMock.ts';

describe('util: hasUserTag', () => {
  it('should find a friend picked from the suggestions', () => {
    const [friend] = toUserMentions({
      users: UserFollowingMappedMock,
      group: 'friends',
    });

    expect(hasUserTag(`hi [${friend?.name}](${friend?.href}) there`)).toBe(
      true,
    );
  });

  it.each([
    ['plain text', 'Great movie'],
    ['a typed name', 'hi @bob'],
    [
      'a cast member',
      '[Steve Carell](https://app.trakt.tv/people/steve-carell)',
    ],
  ])('should ignore %s', (_name, comment) => {
    expect(hasUserTag(comment)).toBe(false);
  });
});
