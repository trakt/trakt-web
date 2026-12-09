import { describe, expect, it } from 'vitest';
import type { ManyFace } from './ManyFace.ts';
import { keepLoadedFaces } from './keepLoadedFaces.ts';

const face = (key: string): ManyFace => ({
  key,
  src: `https://media.example/${key}.webp`,
  character: null,
  title: null,
  year: null,
  movieId: null,
});

describe('keepLoadedFaces', () => {
  it('should keep every face whose image loads, in order', async () => {
    const faces = [face('a'), face('b'), face('c')];

    const kept = await keepLoadedFaces({ faces, load: async () => true });

    expect(kept.map(({ key }) => key)).toEqual(['a', 'b', 'c']);
  });

  it('should drop the faces whose image fails', async () => {
    const faces = [face('a'), face('b'), face('c')];

    const kept = await keepLoadedFaces({
      faces,
      load: async (url) => !url.includes('/b.'),
    });

    expect(kept.map(({ key }) => key)).toEqual(['a', 'c']);
  });

  it('should return no faces when none are given', async () => {
    const kept = await keepLoadedFaces({ faces: [], load: async () => true });

    expect(kept).toEqual([]);
  });
});
