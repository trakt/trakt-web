import { describe, expect, it } from 'vitest';
import { toMessageParts } from './toMessageParts.ts';

describe('util: toMessageParts', () => {
  it('should mark each value inside the sentence', () => {
    const parts = toMessageParts({
      format: ({ pace, date }) => `At ${pace} a night, done around ${date}`,
      values: { pace: '1h 18m', date: 'Jul 2027' },
    });

    expect(parts).toEqual([
      { text: 'At ', isValue: false },
      { text: '1h 18m', isValue: true },
      { text: ' a night, done around ', isValue: false },
      { text: 'Jul 2027', isValue: true },
    ]);
  });

  it('should keep the word order of the translation', () => {
    const parts = toMessageParts({
      format: ({ pace, date }) => `${date} · ${pace}`,
      values: { pace: '2h', date: '2076' },
    });

    expect(parts.map((part) => part.text)).toEqual(['2076', ' · ', '2h']);
    expect(parts.map((part) => part.isValue)).toEqual([true, false, true]);
  });
});
