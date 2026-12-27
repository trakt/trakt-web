import * as m from '$lib/features/i18n/messages.ts';

type Friend = { id: number; name: string };

type ReasonLineParams = {
  viewerId: number;
  friends: ReadonlyArray<Friend>;
  onWatchlist: ReadonlyArray<number>;
  lovedBy: ReadonlyArray<number>;
  because: ReadonlyArray<{ userId: number; title: string }>;
};

type Person = { isViewer: boolean; name: string };
type Watched = Person & { title: string };

function toLovedAndWaiting(lover: Person, waiting: ReadonlyArray<Person>) {
  const other = waiting.find(({ isViewer }) => !isViewer)?.name ?? '';

  if (lover.isViewer) {
    return m.text_watch_with_reason_you_loved_on_friend({ name: other });
  }

  return waiting.some(({ isViewer }) => isViewer)
    ? m.text_watch_with_reason_friend_loved_on_yours({ name: lover.name })
    : m.text_watch_with_reason_friend_loved_on_friend({
        lover: lover.name,
        name: other,
      });
}

function toLoved(loved: ReadonlyArray<Person>) {
  const hasViewer = loved.some(({ isViewer }) => isViewer);
  const [first = '', second = ''] = loved
    .filter(({ isViewer }) => !isViewer)
    .map(({ name }) => name);

  if (loved.length === 1) {
    return hasViewer
      ? m.text_watch_with_reason_you_loved()
      : m.text_watch_with_reason_friend_loved({ name: first });
  }

  if (loved.length === 2) {
    return hasViewer
      ? m.text_watch_with_reason_you_and_friend_loved({ name: first })
      : m.text_watch_with_reason_friends_loved({ first, second });
  }

  return hasViewer
    ? m.text_watch_with_reason_you_and_count_loved({ count: loved.length - 1 })
    : m.text_watch_with_reason_count_loved({ count: loved.length });
}

function toListed(listed: ReadonlyArray<Person>) {
  const hasViewer = listed.some(({ isViewer }) => isViewer);
  const [first = '', second = ''] = listed
    .filter(({ isViewer }) => !isViewer)
    .map(({ name }) => name);

  if (listed.length === 1) {
    return hasViewer
      ? m.text_watch_with_reason_on_yours()
      : m.text_watch_with_reason_on_friend({ name: first });
  }

  if (listed.length === 2) {
    return hasViewer
      ? m.text_watch_with_reason_on_yours_and_friend({ name: first })
      : m.text_watch_with_reason_on_friends({ first, second });
  }

  return hasViewer
    ? m.text_watch_with_reason_on_yours_and_count({ count: listed.length - 1 })
    : m.text_watch_with_reason_on_count({ count: listed.length });
}

function toWatched(first: Watched, second: Watched | undefined) {
  if (!second) {
    return first.isViewer
      ? m.text_watch_with_reason_you_watched({ title: first.title })
      : m.text_watch_with_reason_friend_watched({
          name: first.name,
          title: first.title,
        });
  }

  if (first.title === second.title) {
    return first.isViewer
      ? m.text_watch_with_reason_you_and_friend_watched({
          name: second.name,
          title: first.title,
        })
      : m.text_watch_with_reason_friends_watched({
          first: first.name,
          second: second.name,
          title: first.title,
        });
  }

  return first.isViewer
    ? m.text_watch_with_reason_you_watched_friend_watched({
        title: first.title,
        name: second.name,
        other: second.title,
      })
    : m.text_watch_with_reason_friend_watched_friend_watched({
        first: first.name,
        title: first.title,
        second: second.name,
        other: second.title,
      });
}

export function toReasonLine({
  viewerId,
  friends,
  onWatchlist,
  lovedBy,
  because,
}: ReasonLineParams): string {
  const group = [
    { id: viewerId, isViewer: true, name: '' },
    ...friends.map(({ id, name }) => ({ id, isViewer: false, name })),
  ];
  const listed = group.filter(({ id }) => onWatchlist.includes(id));
  const loved = group.filter(({ id }) => lovedBy.includes(id));
  const isPair = group.length === 2;

  if (listed.length === group.length) {
    return isPair
      ? m.text_watch_with_reason_both_watchlists()
      : m.text_watch_with_reason_all_watchlists();
  }

  const lover = loved.find(({ isViewer }) => !isViewer) ?? loved.at(0);
  const waiting = listed.filter(({ id }) => !lovedBy.includes(id));

  if (lover && waiting.length > 0) return toLovedAndWaiting(lover, waiting);
  if (loved.length > 0) return toLoved(loved);
  if (listed.length > 0) return toListed(listed);

  const [first, second] = group.flatMap((person) => {
    const source = because.find(({ userId }) => userId === person.id);
    return source ? [{ ...person, title: source.title }] : [];
  });

  if (first) return toWatched(first, second);

  return isPair
    ? m.text_watch_with_reason_new_two()
    : m.text_watch_with_reason_new_all();
}
