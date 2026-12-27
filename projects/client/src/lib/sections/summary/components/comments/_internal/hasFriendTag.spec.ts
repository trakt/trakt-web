import { describe, expect, it } from 'vitest';
import { hasFriendTag } from './hasFriendTag.ts';
import { toFriendMentions } from './toFriendMentions.ts';
import { UserFollowingMappedMock } from '$mocks/data/users/mapped/UserFollowingMappedMock.ts';

describe('util: hasFriendTag', () => {
  it('should find a friend picked from the suggestions', () => {
    const [friend] = toFriendMentions(UserFollowingMappedMock);

    expect(hasFriendTag(`hi [${friend?.name}](${friend?.href}) there`)).toBe(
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
    expect(hasFriendTag(comment)).toBe(false);
  });
});
