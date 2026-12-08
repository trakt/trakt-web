import { describe, expect, it } from 'vitest';
import { loadShareImageFile } from './loadShareImageFile.ts';

describe('util: loadShareImageFile', () => {
  it('should wrap the image in a named jpeg file', async () => {
    const fetch = () =>
      Promise.resolve(
        new Response('jpeg', {
          headers: { 'Content-Type': 'image/jpeg' },
          status: 200,
        }),
      );

    const file = await loadShareImageFile({
      url: '/users/sean/yir.jpg?year=2026&shape=story',
      fileName: 'trakt-2026-story.jpg',
      fetch,
    });

    expect(file.name).toBe('trakt-2026-story.jpg');
    expect(file.type).toBe('image/jpeg');
    expect(file.size).toBe(4);
  });

  it('should reject when the image request fails', async () => {
    const fetch = () => Promise.resolve(new Response(null, { status: 404 }));

    await expect(
      loadShareImageFile({ url: '/x.jpg', fileName: 'x.jpg', fetch }),
    ).rejects.toThrow('404');
  });
});
