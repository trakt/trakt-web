import { describe, expect, it } from 'vitest';
import { defaultAvatar } from './defaultAvatar.ts';

const svg = (file: string) => `/placeholders/avatars/svg/${file}.svg`;

describe('util: defaultAvatar', () => {
  it('should pick the avatar at fnv1a32(slug) % 12', () => {
    expect(defaultAvatar({ slug: 'harry', username: 'x' })).toBe(
      svg('02-bun-headphones'),
    );
    expect(
      defaultAvatar({ slug: 'muhammad-isham-c149b0', username: 'x' }),
    ).toBe(svg('03-cap'));
    expect(defaultAvatar({ slug: 'emmamoka', username: 'x' })).toBe(
      svg('06-beret-beard'),
    );
    expect(defaultAvatar({ slug: 'andrei-l-magnea', username: 'x' })).toBe(
      svg('08-sleep-mask'),
    );
    expect(defaultAvatar({ slug: 'sean', username: 'x' })).toBe(
      svg('11-braids-shades'),
    );
  });

  it('should key on the slug, not the display name', () => {
    expect(defaultAvatar({ slug: 'sean', username: 'Sean Rudford' })).toBe(
      defaultAvatar({ slug: 'sean', username: 'Someone Else' }),
    );
  });

  it('should fall back to the username when the slug is missing', () => {
    expect(defaultAvatar({ slug: null, username: 'harry' })).toBe(
      svg('02-bun-headphones'),
    );
  });

  it('should return the 256px PNG of the same avatar', () => {
    expect(defaultAvatar({ slug: 'harry', username: 'x' }, 'png')).toBe(
      '/placeholders/avatars/png/02-bun-headphones@256.png',
    );
  });
});
