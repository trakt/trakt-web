import { describe, expect, it } from 'vitest';
import { toAvatar } from './toAvatar.ts';

const user = { slug: 'harry', username: 'harry' };
const fallback = '/placeholders/avatars/svg/02-bun-headphones.svg';

describe('util: toAvatar', () => {
  it('should use the default avatar when the url is missing', () => {
    expect(toAvatar({ ...user, url: null })).toEqual({
      url: fallback,
      fallback,
    });
    expect(toAvatar({ ...user, url: undefined })).toEqual({
      url: fallback,
      fallback,
    });
  });

  it('should use the default avatar when the url is empty', () => {
    expect(toAvatar({ ...user, url: '  ' })).toEqual({
      url: fallback,
      fallback,
    });
  });

  it('should use the default avatar for any Trakt placeholder', () => {
    const placeholders = [
      'https://media.trakt.tv/hotlink-ok/placeholders/medium/zoidberg.png',
      'https://walter.trakt.tv/hotlink-ok/placeholders/medium/fry.png',
      'media.trakt.tv/hotlink-ok/placeholders/large/leela.png',
    ];

    placeholders.forEach((url) => {
      expect(toAvatar({ ...user, url })).toEqual({ url: fallback, fallback });
    });
  });

  it('should keep a real photo', () => {
    const url =
      'https://media.trakt.tv/users/17646768/avatar.webp?v=1786855949';

    expect(toAvatar({ ...user, url })).toEqual({ url, fallback });
  });

  it('should prepend https to a real photo', () => {
    expect(
      toAvatar({ ...user, url: 'http://media.trakt.tv/users/1/avatar.webp' }),
    ).toEqual({ url: 'https://media.trakt.tv/users/1/avatar.webp', fallback });
  });

  it('should ask Gravatar to fail instead of serving its placeholder', () => {
    const url =
      'https://secure.gravatar.com/avatar/b70df5df01e736b4469d9b86a3773f67?s=256&r=pg&d=https://i2.wp.com/media.trakt.tv/hotlink-ok/placeholders/medium/zoidberg.png';

    expect(toAvatar({ ...user, url })).toEqual({
      url: 'https://secure.gravatar.com/avatar/b70df5df01e736b4469d9b86a3773f67?s=256&r=pg&d=404',
      fallback,
    });
  });

  it('should give the same fallback for every url', () => {
    const urls = [null, 'https://media.trakt.tv/users/1/avatar.webp'];

    urls.forEach((url) => {
      expect(toAvatar({ ...user, url }).fallback).toBe(fallback);
    });
  });
});
