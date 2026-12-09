import { createYirDetail } from '$test/beds/yir/createYirDetail.ts';
import { describe, expect, it } from 'vitest';
import { collectYirKnownTitles } from './collectYirKnownTitles.ts';
import { yirTitleKey } from './yirTitleKey.ts';

describe('util: collectYirKnownTitles', () => {
  const known = collectYirKnownTitles(createYirDetail());

  it('should key shows and movies by type and id', () => {
    const [firstKey, firstEntry] = [...known.entries()].at(0) ?? [];

    expect(firstEntry).toBeDefined();
    expect(firstKey).toBe(
      firstEntry && yirTitleKey({ type: firstEntry.type, id: firstEntry.id }),
    );
  });

  it('should include both a show and a movie', () => {
    const types = new Set([...known.values()].map(({ type }) => type));

    expect(types).toEqual(new Set(['show', 'movie']));
  });
});
