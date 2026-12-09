import { describe, expect, it } from 'vitest';
import { mediaListHeightResolver } from './mediaListHeightResolver.ts';

describe('util: mediaListHeightResolver', () => {
  it('should resolve the poster list height for portrait rails', () => {
    expect(mediaListHeightResolver('portrait')).toBe(
      'var(--height-poster-list)',
    );
  });

  it('should resolve the landscape list height for landscape rails', () => {
    expect(mediaListHeightResolver('landscape')).toBe(
      'var(--height-landscape-list)',
    );
  });

  it('should resolve the large poster list height for large portrait rails', () => {
    expect(mediaListHeightResolver('portrait', 'large')).toBe(
      'var(--height-poster-list-lg)',
    );
  });

  it('should resolve the large landscape list height for large landscape rails', () => {
    expect(mediaListHeightResolver('landscape', 'large')).toBe(
      'var(--height-landscape-list-lg)',
    );
  });
});
