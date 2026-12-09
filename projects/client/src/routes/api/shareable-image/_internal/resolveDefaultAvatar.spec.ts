import { describe, expect, it } from 'vitest';
import { resolveDefaultAvatar } from './resolveDefaultAvatar.ts';

describe('util: resolveDefaultAvatar', () => {
  it('should inline the PNG of a default avatar path', () => {
    const result = resolveDefaultAvatar('/placeholders/avatars/svg/03-cap.svg');

    expect(result).toMatch(/^data:image\/png;base64,/);
  });

  it('should give each default avatar its own image', () => {
    const cap = resolveDefaultAvatar('/placeholders/avatars/svg/03-cap.svg');
    const mask = resolveDefaultAvatar(
      '/placeholders/avatars/svg/08-sleep-mask.svg',
    );

    expect(cap).not.toBe(mask);
  });

  it('should return null for an unknown avatar', () => {
    expect(
      resolveDefaultAvatar('/placeholders/avatars/svg/99-nobody.svg'),
    ).toBeNull();
    expect(resolveDefaultAvatar('https://media.trakt.tv/a.webp')).toBeNull();
    expect(resolveDefaultAvatar(null)).toBeNull();
  });
});
