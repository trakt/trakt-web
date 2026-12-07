import { describe, expect, it } from 'vitest';
import { toFriendNames } from './toFriendNames.ts';

const alex = {
  username: 'alex',
  name: { full: 'Alex', first: 'Alex', last: '' },
};
const sam = { username: 'sam', name: { full: 'Sam', first: 'Sam', last: '' } };
const maya = {
  username: 'maya',
  name: { full: 'Maya', first: 'Maya', last: '' },
};

describe('toFriendNames', () => {
  it('should be null without friends', () => {
    expect(toFriendNames([])).toBeNull();
  });

  it('should name one friend', () => {
    expect(toFriendNames([alex])).toBe('Alex');
  });

  it('should join two friends', () => {
    expect(toFriendNames([alex, sam])).toBe('Alex and Sam');
  });

  it('should be null above two friends so a count is used', () => {
    expect(toFriendNames([alex, sam, maya])).toBeNull();
  });

  it('should fall back to the username without a name', () => {
    expect(
      toFriendNames([
        { username: 'kim', name: { full: '', first: '', last: '' } },
      ]),
    ).toBe('@kim');
  });
});
