import { describe, expect, it } from 'vitest';
import type { FriendsLineMessages } from './FriendsLineMessages.ts';
import type { HistoryFriend } from './HistoryFriend.ts';
import { toFriendsLine } from './toFriendsLine.ts';

const messages: FriendsLineMessages = {
  one: ({ name }) => `${name} watched it too`,
  two: ({ first, second }) => `${first} and ${second} watched it too`,
  three: ({ first, second, third }) =>
    `${first}, ${second} and ${third} watched it too`,
  many: ({ first, second, count }) =>
    `${first}, ${second} and ${count} more watched it too`,
  shortOne: ({ name }) => `${name} watched too`,
  shortMany: ({ name, count }) => `${name} +${count} watched too`,
};

const sefer: HistoryFriend = { id: 1, name: 'Sefer', slug: 'sefer' };
const kevin: HistoryFriend = { id: 2, name: 'Kevin', slug: 'kevin' };
const sean: HistoryFriend = { id: 3, name: 'Sean', slug: 'sean' };
const vlad: HistoryFriend = { id: 4, name: 'Vlad', slug: 'vlad' };

const toText = (params: {
  friends: ReadonlyArray<HistoryFriend>;
  isShort?: boolean;
}) =>
  toFriendsLine({ isShort: false, messages, ...params })
    .map((segment) =>
      segment.type === 'text' ? segment.text : segment.friend.name,
    )
    .join('');

describe('util: toFriendsLine', () => {
  it('should be empty without friends', () => {
    expect(toFriendsLine({ friends: [], isShort: false, messages })).toEqual(
      [],
    );
  });

  it('should name one friend', () => {
    expect(toText({ friends: [sefer] })).toBe('Sefer watched it too');
  });

  it('should name two friends with "and"', () => {
    expect(toText({ friends: [sefer, kevin] })).toBe(
      'Sefer and Kevin watched it too',
    );
  });

  it('should name three friends', () => {
    expect(toText({ friends: [sefer, kevin, sean] })).toBe(
      'Sefer, Kevin and Sean watched it too',
    );
  });

  it('should count the rest from four friends', () => {
    expect(toText({ friends: [sefer, kevin, sean, vlad] })).toBe(
      'Sefer, Kevin and 2 more watched it too',
    );
  });

  it('should shorten to the first name and a count on phones', () => {
    expect(toText({ friends: [sefer, kevin, sean], isShort: true })).toBe(
      'Sefer +2 watched too',
    );
    expect(toText({ friends: [sefer, kevin], isShort: true })).toBe(
      'Sefer +1 watched too',
    );
  });

  it('should not add a count to the short form of one friend', () => {
    expect(toText({ friends: [sefer], isShort: true })).toBe(
      'Sefer watched too',
    );
  });

  it('should keep every named friend as a link target in order', () => {
    const friends = toFriendsLine({
      friends: [kevin, sean, sefer],
      isShort: false,
      messages,
    }).flatMap((segment) =>
      segment.type === 'friend' ? [segment.friend] : [],
    );

    expect(friends).toEqual([kevin, sean, sefer]);
  });
});
