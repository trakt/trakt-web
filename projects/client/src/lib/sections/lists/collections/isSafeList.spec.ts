import { describe, expect, it } from 'vitest';
import { isSafeList } from './isSafeList.ts';

const list = (name: string, description = '') => ({ name, description });

describe('util: isSafeList', () => {
  it('should drop a name that starts with an unsafe word', () => {
    expect(isSafeList(list('Sexflix'))).toBe(false);
  });

  it('should keep words that only contain an unsafe word', () => {
    expect(isSafeList(list('Essex Murders'))).toBe(true);
  });

  it('should match case-insensitively', () => {
    expect(isSafeList(list('NSFW picks'))).toBe(false);
  });

  it('should check the description too', () => {
    expect(isSafeList(list('Night in', 'adult explicite erotic nc-17'))).toBe(
      false,
    );
  });

  it('should drop 18+ and nc-17 markers', () => {
    expect(isSafeList(list('Movies 18+'))).toBe(false);
    expect(isSafeList(list('Rated NC-17'))).toBe(false);
  });

  it('should keep ordinary lists', () => {
    expect(isSafeList(list('Best Sci-Fi', 'Space operas and more'))).toBe(true);
  });
});
