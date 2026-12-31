import { describe, expect, it } from 'vitest';
import { createDelightLimits } from './createDelightLimits.ts';

const createStorage = () => {
  const values = new Map<string, string>();

  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
};

describe('util: createDelightLimits', () => {
  it('should allow a moment once', () => {
    const { claim } = createDelightLimits({ storage: createStorage() });

    expect(claim({ userId: 1, key: 'season:2:1' })).toBe(true);
    expect(claim({ userId: 1, key: 'season:2:1' })).toBe(false);
  });

  it('should keep other moments and other people separate', () => {
    const { claim } = createDelightLimits({ storage: createStorage() });
    claim({ userId: 1, key: 'season:2:1' });

    expect(claim({ userId: 1, key: 'season:2:2' })).toBe(true);
    expect(claim({ userId: 2, key: 'season:2:1' })).toBe(true);
  });

  it('should remember across visits', () => {
    const storage = createStorage();
    createDelightLimits({ storage }).claim({ userId: 1, key: 'a' });

    expect(
      createDelightLimits({ storage }).claim({ userId: 1, key: 'a' }),
    ).toBe(false);
  });
});
