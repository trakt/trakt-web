import { describe, expect, it } from 'vitest';
import { toReasonLine } from './toReasonLine.ts';

const YOU = 1;
const SAM = { id: 2, name: 'Sam' };
const PRIYA = { id: 3, name: 'Priya' };
const LEO = { id: 4, name: 'Leo' };

type Case = {
  name: string;
  friends?: (typeof SAM)[];
  onWatchlist?: number[];
  lovedBy?: number[];
  because?: { userId: number; title: string }[];
  expected: string;
};

const TWO: Case[] = [
  {
    name: 'both watchlists',
    onWatchlist: [YOU, SAM.id],
    because: [{ userId: YOU, title: 'Dune' }],
    expected: 'On both watchlists',
  },
  {
    name: 'friend loved, on yours',
    lovedBy: [SAM.id],
    onWatchlist: [YOU],
    expected: 'Sam loved it, and it is on your watchlist',
  },
  {
    name: 'you loved, on friend',
    lovedBy: [YOU],
    onWatchlist: [SAM.id],
    expected: "You loved it, and it is on Sam's watchlist",
  },
  { name: 'friend loved', lovedBy: [SAM.id], expected: 'Sam loved it' },
  { name: 'you loved', lovedBy: [YOU], expected: 'You loved it' },
  {
    name: 'both loved',
    lovedBy: [SAM.id, YOU],
    expected: 'You and Sam loved it',
  },
  {
    name: 'loved beats a watchlist entry of the same person',
    lovedBy: [SAM.id],
    onWatchlist: [SAM.id],
    expected: 'Sam loved it',
  },
  { name: 'on yours', onWatchlist: [YOU], expected: 'On your watchlist' },
  {
    name: 'on theirs',
    onWatchlist: [SAM.id],
    because: [{ userId: YOU, title: 'Dune' }],
    expected: "On Sam's watchlist",
  },
  {
    name: 'because you',
    because: [{ userId: YOU, title: 'Dune' }],
    expected: 'Because you watched Dune',
  },
  {
    name: 'because friend',
    because: [{ userId: SAM.id, title: 'Dune' }],
    expected: 'Because Sam watched Dune',
  },
  {
    name: 'one each, you first whatever the order',
    because: [
      { userId: SAM.id, title: 'Her' },
      { userId: YOU, title: 'Dune' },
    ],
    expected: 'You watched Dune, Sam watched Her',
  },
  {
    name: 'one each on the same title',
    because: [
      { userId: YOU, title: 'Dune' },
      { userId: SAM.id, title: 'Dune' },
    ],
    expected: 'You and Sam watched Dune',
  },
  { name: 'nothing known', expected: 'New to you both' },
  {
    name: 'ids outside the group',
    onWatchlist: [99],
    lovedBy: [99],
    because: [{ userId: 99, title: 'Dune' }],
    expected: 'New to you both',
  },
];

const GROUP: Case[] = [
  {
    name: 'everyone listed',
    friends: [SAM, PRIYA],
    onWatchlist: [YOU, SAM.id, PRIYA.id],
    expected: "On everyone's watchlist",
  },
  {
    name: 'friend loved, on another friend',
    friends: [SAM, PRIYA],
    lovedBy: [SAM.id],
    onWatchlist: [PRIYA.id],
    expected: "Sam loved it, and it is on Priya's watchlist",
  },
  {
    name: 'a friend is named as the lover before you',
    friends: [SAM, PRIYA],
    lovedBy: [YOU, SAM.id],
    onWatchlist: [PRIYA.id],
    expected: "Sam loved it, and it is on Priya's watchlist",
  },
  {
    name: 'two friends loved',
    friends: [SAM, PRIYA],
    lovedBy: [PRIYA.id, SAM.id],
    expected: 'Sam and Priya loved it',
  },
  {
    name: 'you and two friends loved',
    friends: [SAM, PRIYA, LEO],
    lovedBy: [YOU, SAM.id, PRIYA.id],
    expected: 'You and 2 friends loved it',
  },
  {
    name: 'three friends loved',
    friends: [SAM, PRIYA, LEO],
    lovedBy: [SAM.id, PRIYA.id, LEO.id],
    expected: '3 friends loved it',
  },
  {
    name: 'on yours and one friend',
    friends: [SAM, PRIYA],
    onWatchlist: [YOU, PRIYA.id],
    expected: "On your and Priya's watchlists",
  },
  {
    name: 'on two friends',
    friends: [SAM, PRIYA],
    onWatchlist: [SAM.id, PRIYA.id],
    expected: "On Sam's and Priya's watchlists",
  },
  {
    name: 'on yours and two friends',
    friends: [SAM, PRIYA, LEO],
    onWatchlist: [YOU, SAM.id, PRIYA.id],
    expected: "On your watchlist and 2 friends' watchlists",
  },
  {
    name: 'on three friends',
    friends: [SAM, PRIYA, LEO],
    onWatchlist: [SAM.id, PRIYA.id, LEO.id],
    expected: "On 3 friends' watchlists",
  },
  {
    name: 'two friends watched different titles',
    friends: [SAM, PRIYA],
    because: [
      { userId: PRIYA.id, title: 'Her' },
      { userId: SAM.id, title: 'Dune' },
    ],
    expected: 'Sam watched Dune, Priya watched Her',
  },
  {
    name: 'two friends watched the same title',
    friends: [SAM, PRIYA],
    because: [
      { userId: SAM.id, title: 'Dune' },
      { userId: PRIYA.id, title: 'Dune' },
    ],
    expected: 'Sam and Priya watched Dune',
  },
  {
    name: 'nothing known',
    friends: [SAM, PRIYA],
    expected: 'New to all of you',
  },
];

describe('toReasonLine', () => {
  it.each([...TWO, ...GROUP])(
    'should explain $name as "$expected"',
    ({
      friends = [SAM],
      onWatchlist = [],
      lovedBy = [],
      because = [],
      expected,
    }) => {
      expect(
        toReasonLine({
          viewerId: YOU,
          friends,
          onWatchlist,
          lovedBy,
          because,
        }),
      ).toBe(expected);
    },
  );
});
