import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toWatchWithGroup } from './toWatchWithGroup.ts';

const toFriend = (slug: string, id: number) => ({
  ...UserProfileHarryMappedMock,
  id,
  slug,
  username: slug,
});

const leo = toFriend('leo', 1);
const priya = toFriend('priya', 2);
const base = { friends: [leo, priya], watching: [], picked: [] };

describe('toWatchWithGroup', () => {
  it('should keep the members in the order they were picked', () => {
    const { members } = toWatchWithGroup({
      ...base,
      watching: ['priya', 'leo'],
      isSplit: true,
    });

    expect(members).toEqual([priya, leo]);
  });

  it('should wait for the find step on a single column', () => {
    const picked = { ...base, picked: ['leo'] };

    expect(toWatchWithGroup({ ...picked, isSplit: false }).hasResults).toBe(
      false,
    );
    expect(toWatchWithGroup({ ...picked, isSplit: true }).hasResults).toBe(
      true,
    );
  });

  it('should have no results before anyone is picked', () => {
    expect(toWatchWithGroup({ ...base, isSplit: true }).hasResults).toBe(false);
  });

  it('should report a member who is not a friend', () => {
    const group = toWatchWithGroup({
      ...base,
      watching: ['leo', 'stranger'],
      isSplit: true,
    });

    expect(group.members).toEqual([leo]);
    expect(group.isEveryoneFound).toBe(false);
  });
});
