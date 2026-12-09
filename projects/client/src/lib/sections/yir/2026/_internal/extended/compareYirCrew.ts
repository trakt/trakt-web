import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { YirCrewComparison } from './YirCrewComparison.ts';
import type { YirCrewPerson } from './YirCrewPerson.ts';
import type { YirCrewPick } from './YirCrewPick.ts';
import type { YirCrewRank } from './YirCrewRank.ts';
import type { YirCrewTwin } from './YirCrewTwin.ts';

type CompareYirCrewParams = {
  me: YirCrewPerson;
  crew: ReadonlyArray<YirCrewPerson>;
};

const entriesOf = ({ mostWatched }: YirCrewPerson): ReadonlyArray<MediaEntry> =>
  [...mostWatched.shows, ...mostWatched.movies].map(({ entry }) => entry);

function rankEveryone({ me, crew }: CompareYirCrewParams) {
  const toRank = (person: YirCrewPerson, isMe: boolean): YirCrewRank => ({
    name: person.name,
    avatar: person.avatar,
    hours: person.hours,
    isMe,
  });

  return [
    toRank(me, true),
    ...crew.map((person) => toRank(person, false)),
  ].sort((a, b) => b.hours - a.hours);
}

function findTwin({ me, crew }: CompareYirCrewParams): YirCrewTwin | null {
  const mine = new Set(entriesOf(me).map(({ key }) => key));
  const candidates = crew.map((person) => ({
    name: person.name,
    avatar: person.avatar,
    titles: entriesOf(person).filter(({ key }) => mine.has(key)),
  }));

  return candidates.reduce<YirCrewTwin | null>(
    (twin, candidate) =>
      candidate.titles.length > (twin?.titles.length ?? 0) ? candidate : twin,
    null,
  );
}

function pickFor({
  me,
  person,
}: {
  me: YirCrewPerson;
  person: YirCrewPerson;
}): YirCrewPick | null {
  const type = person.mostWatched.shows.length > 0 ? 'shows' : 'movies';
  const top = person.mostWatched[type].at(0);
  if (!top) return null;

  const position = me.mostWatched[type].findIndex(
    ({ entry }) => entry.key === top.entry.key,
  );

  return {
    name: person.name,
    title: top.entry.title,
    rank: position < 0 ? null : position + 1,
  };
}

/**
 * The viewer's year next to the crew's: who watched the most, how many the
 * viewer out-watched, who shares the most of their most watched titles, and
 * where each crew member's number one lands on the viewer's own list.
 */
export function compareYirCrew({
  me,
  crew,
}: CompareYirCrewParams): YirCrewComparison {
  return {
    ranking: rankEveryone({ me, crew }),
    outWatched: crew.filter(({ hours }) => hours < me.hours).length,
    total: crew.length,
    twin: findTwin({ me, crew }),
    picks: crew.flatMap((person) => {
      const pick = pickFor({ me, person });
      return pick ? [pick] : [];
    }),
  };
}
