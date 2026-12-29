import { describe, expect, it, vi } from 'vitest';
import { storeShareImage } from './storeShareImage.ts';

function storeWith({
  put,
  context,
}: {
  put: () => Promise<unknown>;
  context?: unknown;
}) {
  return storeShareImage({
    platform: { env: { R2_WALTER: { put } }, context } as never,
    path: 'share/movie.jpg',
    buffer: new ArrayBuffer(1),
    customMetadata: { version: '1' },
  });
}

describe('storeShareImage', () => {
  it('should not hold the response back when the worker can finish later', async () => {
    const waitUntil = vi.fn();
    const pending = new Promise(() => {});

    await storeWith({ put: () => pending, context: { waitUntil } });

    expect(waitUntil).toHaveBeenCalledOnce();
  });

  it('should wait for the write when there is no worker context', async () => {
    const events: string[] = [];
    const put = async () => {
      await Promise.resolve();
      events.push('written');
    };

    await storeWith({ put });
    events.push('returned');

    expect(events).toEqual(['written', 'returned']);
  });

  it('should survive a failed write', async () => {
    await expect(
      storeWith({ put: () => Promise.reject(new Error('full')) }),
    ).resolves.toBeUndefined();
  });
});
