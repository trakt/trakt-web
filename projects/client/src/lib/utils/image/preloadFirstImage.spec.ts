import { describe, expect, it } from 'vitest';
import { preloadFirstImage } from './preloadFirstImage.ts';

describe('util: preloadFirstImage', () => {
  const loadOnly = (good: string) => (url: string) =>
    Promise.resolve(url === good);

  it('should return the first url that loads', async () => {
    const url = await preloadFirstImage({
      urls: ['a', 'b'],
      load: loadOnly('a'),
    });

    expect(url).toBe('a');
  });

  it('should fall through to the next url', async () => {
    const url = await preloadFirstImage({
      urls: ['a', 'b'],
      load: loadOnly('b'),
    });

    expect(url).toBe('b');
  });

  it('should return null when none load', async () => {
    const url = await preloadFirstImage({
      urls: ['a', 'b'],
      load: loadOnly('c'),
    });

    expect(url).toBeNull();
  });
});
