import { describe, expect, it } from 'vitest';
import { toVipUpsellSource } from './toVipUpsellSource.ts';

describe('util: toVipUpsellSource', () => {
  it('should keep a known source', () => {
    expect(toVipUpsellSource('navbar-mobile')).toBe('navbar-mobile');
  });

  it('should keep the Reality Check source', () => {
    expect(toVipUpsellSource('reality-check')).toBe('reality-check');
  });

  it('should keep the season recap source', () => {
    expect(toVipUpsellSource('season-recap')).toBe('season-recap');
  });

  it('should keep the movie lore source', () => {
    expect(toVipUpsellSource('movie-lore')).toBe('movie-lore');
  });

  it('should keep the show lore source', () => {
    expect(toVipUpsellSource('show-lore')).toBe('show-lore');
  });

  it('should keep the Year in Review email source', () => {
    expect(toVipUpsellSource('yir-email')).toBe('yir-email');
  });

  it('should keep a promotion source', () => {
    expect(toVipUpsellSource('promotion-spring-offer')).toBe(
      'promotion-spring-offer',
    );
  });

  it.each([
    ['an unknown source', 'made-up'],
    ['a malformed promotion source', 'promotion-<script>'],
    ['an empty string', ''],
    ['null', null],
    ['undefined', undefined],
  ])('should fall back to direct for %s', (_, raw) => {
    expect(toVipUpsellSource(raw)).toBe('direct');
  });
});
