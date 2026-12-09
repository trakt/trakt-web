import type { MediaEntry } from '$lib/requests/models/MediaEntry';
import type { YirDetail } from '$lib/requests/models/YirDetail';
import { PLACEHOLDERS } from '$lib/utils/assets.ts';

const OPTION_COUNT = 3;

export type YirGuessOption = Readonly<{
  entry: MediaEntry;
  plays: number;
  minutes: number;
}>;

export type YirGuessOptions = Readonly<{
  answerKey: string;
  options: ReadonlyArray<YirGuessOption>;
}>;

const hasPoster = (option: YirGuessOption) =>
  !PLACEHOLDERS.includes(option.entry.poster.url.medium);

const byTitle = (a: YirGuessOption, b: YirGuessOption) =>
  a.entry.title.localeCompare(b.entry.title) ||
  a.entry.key.localeCompare(b.entry.key);

type PickYirGuessOptionsParams = Readonly<{
  mostWatched: YirDetail['mostWatched'];
  /** The title the intro reel already revealed as the year's #1. */
  revealedKey: string | null;
}>;

/**
 * The runner-up after the title the reel revealed, plus the next two as
 * decoys, ranked by time watched like the most watched lists. Skipped when the
 * runner-up is tied, since the guess would have no single right answer. Options are ordered by title so the answer's position
 * gives nothing away.
 */
export function pickYirGuessOptions({
  mostWatched,
  revealedKey,
}: PickYirGuessOptionsParams): YirGuessOptions | null {
  const ranked = [...mostWatched.shows, ...mostWatched.movies]
    .filter((option) => option.entry.key !== revealedKey)
    .filter(hasPoster)
    .toSorted((a, b) => b.minutes - a.minutes)
    .slice(0, OPTION_COUNT);

  const answer = ranked.at(0);
  const next = ranked.at(1);
  if (!answer || !next || ranked.length < OPTION_COUNT) return null;
  if (answer.minutes === next.minutes) return null;

  return {
    answerKey: answer.entry.key,
    options: ranked.toSorted(byTitle),
  };
}
