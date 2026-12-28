import { describe, expect, it } from 'vitest';
import { parseWatchWithParams } from './parseWatchWithParams.ts';

const parse = (query: string) =>
  parseWatchWithParams(new URLSearchParams(query));

describe('parseWatchWithParams', () => {
  it.each([
    ['', [], []],
    ['with=', [], []],
    ['with=sam', ['sam'], []],
    ['with=sam,priya', ['sam', 'priya'], []],
    ['with=sam%2Cpriya', ['sam', 'priya'], []],
    ['with=%20sam%20,,priya,', ['sam', 'priya'], []],
    ['with=sam,sam,priya', ['sam', 'priya'], []],
    ['with=a,b,c,d', ['a', 'b', 'c'], []],
    ['picked=sam,priya', [], ['sam', 'priya']],
  ])('should read "%s"', (query, watching, picked) => {
    expect(parse(query)).toEqual({ watching, picked, type: undefined });
  });

  it.each([
    ['with=sam&type=movie', 'movie'],
    ['with=sam&type=show', 'show'],
    ['with=sam&type=episode', undefined],
    ['with=sam&type=', undefined],
  ])('should read the type in "%s"', (query, type) => {
    expect(parse(query).type).toBe(type);
  });
});
