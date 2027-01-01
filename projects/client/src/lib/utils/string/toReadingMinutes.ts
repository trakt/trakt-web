import { countWords } from './countWords.ts';

const WORDS_PER_MINUTE = 200;

export function toReadingMinutes(texts: ReadonlyArray<string>): number {
  return Math.max(1, Math.ceil(countWords(texts.join(' ')) / WORDS_PER_MINUTE));
}
