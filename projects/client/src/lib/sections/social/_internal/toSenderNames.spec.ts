import { describe, expect, it } from 'vitest';
import { toSenderNames } from './toSenderNames.ts';

const person = (first: string, last: string) => ({
  username: first.toLowerCase(),
  name: { full: `${first} ${last}`, first, last },
});

const leo = person('Leo', 'Marsh');
const priya = person('Priya', 'Raman');
const sam = person('Sam', 'Okafor');

describe('toSenderNames', () => {
  it('should name one sender', () => {
    expect(toSenderNames([leo])).toBe('Leo');
  });

  it('should name two senders', () => {
    expect(toSenderNames([leo, priya])).toBe('Leo and Priya');
  });

  it('should count the rest after the first of three', () => {
    expect(toSenderNames([leo, priya, sam])).toBe('Leo +2');
  });

  it('should be empty without senders', () => {
    expect(toSenderNames([])).toBe('');
  });
});
