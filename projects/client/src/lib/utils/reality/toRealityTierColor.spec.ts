import { describe, expect, it } from 'vitest';
import { toRealityTierColor } from './toRealityTierColor.ts';

describe('util: toRealityTierColor', () => {
  it('should colour each stage from green to red', () => {
    expect(toRealityTierColor('faithful')).toBe('var(--green-400)');
    expect(toRealityTierColor('mostly_true')).toBe('var(--green-200)');
    expect(toRealityTierColor('loose')).toBe('var(--yellow-400)');
    expect(toRealityTierColor('in_name_only')).toBe('var(--red-400)');
  });

  it('should leave an unclear verdict uncoloured', () => {
    expect(toRealityTierColor('unclear')).toBeUndefined();
  });
});
