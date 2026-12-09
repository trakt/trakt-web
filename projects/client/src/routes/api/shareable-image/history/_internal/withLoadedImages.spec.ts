import type { HistoryShareData } from '$lib/features/share/models/HistoryShareData.ts';
import { describe, expect, it } from 'vitest';
import { withLoadedImages } from './withLoadedImages.ts';

const photo = 'https://media.trakt.tv/users/1/avatar.webp';

const toData = (avatarUrl: string | null) =>
  ({
    imageUrl: null,
    user: {
      name: 'harry',
      avatarUrl,
      tier: 'free',
    },
  }) as unknown as HistoryShareData;

describe('util: withLoadedImages', () => {
  it('should keep a photo that loaded', () => {
    const result = withLoadedImages({
      data: toData(photo),
      loaded: new Set([photo]),
    });

    expect(result.user.avatarUrl).toBe(photo);
  });

  it('should drop a photo that did not load', () => {
    const result = withLoadedImages({
      data: toData(photo),
      loaded: new Set(),
    });

    expect(result.user.avatarUrl).toBeNull();
  });
});
