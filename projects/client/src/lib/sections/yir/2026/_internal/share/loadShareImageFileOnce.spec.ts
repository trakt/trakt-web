import { describe, expect, it, vi } from 'vitest';
import { loadShareImageFileOnce } from './loadShareImageFileOnce.ts';

const jpeg = () =>
  Promise.resolve(
    new Response('jpeg', {
      status: 200,
      headers: { 'Content-Type': 'image/jpeg' },
    }),
  );

describe('util: loadShareImageFileOnce', () => {
  it('should share one request between callers of the same image', async () => {
    const fetch = vi.fn(jpeg);
    const props = { url: '/once/story.jpg', fileName: 'story.jpg', fetch };

    const [first, second] = await Promise.all([
      loadShareImageFileOnce(props),
      loadShareImageFileOnce(props),
    ]);

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);
  });

  it('should request the image again after a failure', async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockImplementationOnce(jpeg);
    const props = { url: '/once/feed.jpg', fileName: 'feed.jpg', fetch };

    await expect(loadShareImageFileOnce(props)).rejects.toThrow('404');
    const file = await loadShareImageFileOnce(props);

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(file.name).toBe('feed.jpg');
  });
});
