import { describe, expect, it } from 'vitest';
import { toChannelBadge } from './toChannelBadge.ts';

describe('util: toChannelBadge', () => {
  it.each([
    ['trakt.tv/assets/channels/amazon-channel-1.png.webp', 'prime-video'],
    ['trakt.tv/assets/channels/apple-tv-1.png.webp', 'apple-tv'],
    ['trakt.tv/assets/channels/roku-1.png.webp', 'roku'],
    ['trakt.tv/assets/channels/free-1.png.webp', 'free'],
    ['trakt.tv/assets/channels/ads-1.png.webp', 'ads'],
  ])('should map %s to %s', (url, expected) => {
    expect(toChannelBadge(url)).toBe(expected);
  });

  it('should return null for unknown or missing channels', () => {
    expect(toChannelBadge('trakt.tv/assets/channels/other.png')).toBeNull();
    expect(toChannelBadge(null)).toBeNull();
  });
});
