import type { FriendsLineMessages } from './FriendsLineMessages.ts';
import type { FriendsLineSegment } from './FriendsLineSegment.ts';
import type { HistoryFriend } from './HistoryFriend.ts';

type ToFriendsLineParams = {
  friends: ReadonlyArray<HistoryFriend>;
  isShort: boolean;
  messages: FriendsLineMessages;
};

const OPEN = '';
const CLOSE = '';

const slot = (index: number) => `${OPEN}${index}${CLOSE}`;

function toMessage({ friends, isShort, messages }: ToFriendsLineParams) {
  const count = friends.length;
  const [first, second, third] = [slot(0), slot(1), slot(2)];

  if (count === 0) return '';
  if (count === 1) {
    return isShort
      ? messages.shortOne({ name: first })
      : messages.one({ name: first });
  }
  if (isShort) return messages.shortMany({ name: first, count: count - 1 });
  if (count === 2) return messages.two({ first, second });
  if (count === 3) return messages.three({ first, second, third });

  return messages.many({ first, second, count: count - 2 });
}

function toSegments({
  message,
  friends,
}: {
  message: string;
  friends: ReadonlyArray<HistoryFriend>;
}): FriendsLineSegment[] {
  return message
    .split(new RegExp(`${OPEN}(\\d+)${CLOSE}`))
    .map((part, index): FriendsLineSegment | null => {
      if (index % 2 === 0) return part ? { type: 'text', text: part } : null;

      const friend = friends.at(Number(part));
      return friend ? { type: 'friend', friend } : null;
    })
    .filter((segment) => segment !== null);
}

export function toFriendsLine(params: ToFriendsLineParams) {
  return toSegments({
    message: toMessage(params),
    friends: params.friends,
  });
}
