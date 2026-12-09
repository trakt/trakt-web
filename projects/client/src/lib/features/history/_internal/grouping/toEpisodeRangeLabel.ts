import * as m from '$lib/features/i18n/messages.ts';
import type { EpisodeActivityHistory } from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';

type EpisodeRef = { season: number; number: number };

function compareEpisodes(a: EpisodeRef, b: EpisodeRef) {
  return a.season - b.season || a.number - b.number;
}

function toUniqueSorted(entries: ReadonlyArray<EpisodeActivityHistory>) {
  const refs = entries.map(({ episode }) => ({
    season: episode.season,
    number: episode.number,
  }));

  return refs
    .filter(
      (ref, index) =>
        refs.findIndex((other) => compareEpisodes(other, ref) === 0) === index,
    )
    .toSorted(compareEpisodes);
}

function isConsecutive(episodes: ReadonlyArray<EpisodeRef>) {
  return episodes.every((episode, index) => {
    const previous = episodes.at(index - 1);
    return index === 0 || episode.number === (previous?.number ?? 0) + 1;
  });
}

function toSingleSeasonLabel(episodes: ReadonlyArray<EpisodeRef>) {
  const first = episodes.at(0);
  const last = episodes.at(-1);
  if (!first || !last) return '';

  if (episodes.length === 1) {
    return m.text_history_episode_single({
      season: first.season,
      number: first.number,
    });
  }

  if (isConsecutive(episodes)) {
    return m.text_history_episode_range({
      season: first.season,
      first: first.number,
      last: last.number,
    });
  }

  return m.text_history_episode_list({
    season: first.season,
    episodes: episodes
      .map(({ number }) => m.text_history_episode_token({ number }))
      .join(', '),
  });
}

export function toEpisodeRangeLabel(
  entries: ReadonlyArray<EpisodeActivityHistory>,
): string {
  const episodes = toUniqueSorted(entries);
  const first = episodes.at(0);
  const last = episodes.at(-1);
  if (!first || !last) return '';
  if (first.season === last.season) return toSingleSeasonLabel(episodes);

  return m.text_history_episode_across({
    fromSeason: first.season,
    fromEpisode: first.number,
    toSeason: last.season,
    toEpisode: last.number,
  });
}
