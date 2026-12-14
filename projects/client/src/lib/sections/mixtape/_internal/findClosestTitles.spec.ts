import { describe, expect, it } from 'vitest';
import { findClosestTitles } from './findClosestTitles.ts';

const encode = (values: number[]) =>
  btoa(String.fromCharCode(...new Uint8Array(Int8Array.from(values).buffer)));

describe('findClosestTitles', () => {
  it('should rank titles that miss the cutoff, closest first', () => {
    const closest = findClosestTitles({
      picks: [1],
      candidates: [2, 3],
      vectors: {
        cutoff: 0.5,
        vectors: {
          '1': encode([127, 0, 0]),
          '2': encode([0, 0, 127]),
          '3': encode([40, 120, 0]),
        },
      },
    });

    expect(closest.map(({ id }) => id)).toEqual([3, 2]);
  });

  it('should offer six titles at most', () => {
    const ids = Array.from({ length: 9 }, (_, index) => index + 2);

    const closest = findClosestTitles({
      picks: [1],
      candidates: ids,
      vectors: {
        cutoff: 0.5,
        vectors: Object.fromEntries(
          [1, ...ids].map((id) => [String(id), encode([id, 127, 0])]),
        ),
      },
    });

    expect(closest).toHaveLength(6);
  });

  it('should offer a title once when it is a candidate twice', () => {
    const closest = findClosestTitles({
      picks: [1],
      candidates: [2, 3, 2],
      vectors: {
        cutoff: 0.5,
        vectors: {
          '1': encode([127, 0, 0]),
          '2': encode([0, 0, 127]),
          '3': encode([40, 120, 0]),
        },
      },
    });

    expect(closest.map(({ id }) => id)).toEqual([3, 2]);
  });

  it('should offer nothing while a pick has no vector', () => {
    expect(
      findClosestTitles({
        picks: [1],
        candidates: [2],
        vectors: { cutoff: 0.5, vectors: {} },
      }),
    ).toEqual([]);
  });
});
