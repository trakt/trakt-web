import * as m from '$lib/features/i18n/messages.ts';
import type { EpisodeProgressEntry } from '$lib/requests/models/EpisodeProgressEntry.ts';
import { episodeNumberLabel } from '$lib/utils/intl/episodeNumberLabel.ts';

type ProgressOutlook = {
  /** The episode to watch next, or null when nothing aired is left. */
  next: {
    kicker: string;
    /** Its name, or its number when the API has no name for it. */
    label: string;
    /** Its number, e.g. "S2 • E3". */
    episode: string;
  } | null;
  /** The last episode seen, or null before the first one. */
  previous: {
    kicker: string;
    season: number;
    number: number;
    title: string | null;
    overview: string | null;
  } | null;
};

const toText = (value: string | Nil) => value?.trim() || null;

function toNextKicker({
  isStarted,
  episode,
  title,
}: {
  isStarted: boolean;
  episode: string;
  title: string | null;
}) {
  if (!title) {
    return isStarted ? m.text_recap_up_next() : m.text_recap_start_with();
  }

  return isStarted
    ? m.text_recap_up_next_episode({ episode })
    : m.text_recap_start_with_episode({ episode });
}

/**
 * What the Progress column says: the episode to watch next - its name, with
 * its number moved up into the kicker - and the one seen last: its number,
 * name and, when the API has one, its synopsis.
 * A progress entry without a next episode carries id -1.
 */
export function toProgressOutlook(
  progress: EpisodeProgressEntry,
): ProgressOutlook {
  const isStarted = progress.completed > 0;
  const hasNext = progress.id > 0 && progress.remaining > 0;
  const lastEpisode = progress.lastEpisode;
  const hasPrevious =
    isStarted && lastEpisode != null && lastEpisode.season >= 0;

  const episode = episodeNumberLabel({
    seasonNumber: progress.season,
    episodeNumber: progress.number,
  });
  const title = toText(progress.title);

  return {
    next: hasNext
      ? {
          kicker: toNextKicker({ isStarted, episode, title }),
          label: title ?? episode,
          episode,
        }
      : null,
    previous: hasPrevious
      ? {
          kicker: m.text_recap_previously({
            episode: episodeNumberLabel({
              seasonNumber: lastEpisode.season,
              episodeNumber: lastEpisode.number,
            }),
          }),
          season: lastEpisode.season,
          number: lastEpisode.number,
          title: toText(lastEpisode.title),
          overview: toText(lastEpisode.overview),
        }
      : null,
  };
}
