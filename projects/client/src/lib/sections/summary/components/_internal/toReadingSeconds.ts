import { countWords } from '$lib/utils/string/countWords.ts';

const WORDS_PER_SECOND = 2.8;
const SETTLE_SECONDS = 1.5;
const MIN_SECONDS = 4.5;

export function toReadingSeconds(text: string) {
  return Math.max(
    MIN_SECONDS,
    countWords(text) / WORDS_PER_SECOND + SETTLE_SECONDS,
  );
}
