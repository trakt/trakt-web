import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchLivingPoster } from './fetchLivingPoster.ts';
import { fetchLivingPosterIndex } from './fetchLivingPosterIndex.ts';
import { isLivingPosterAvailable } from './isLivingPosterAvailable.ts';

vi.mock('./fetchLivingPosterIndex.ts', () => ({
  fetchLivingPosterIndex: vi.fn(),
}));
vi.mock('./fetchLivingPoster.ts', () => ({ fetchLivingPoster: vi.fn() }));

const target = { type: 'movie', id: 10 } as const;
const index = { movies: new Set([10]), shows: new Set([20]) };

describe('util: isLivingPosterAvailable', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('should be true when the index lists the title and its poster loads', async () => {
    vi.mocked(fetchLivingPosterIndex).mockResolvedValue(index);
    vi.mocked(fetchLivingPoster).mockResolvedValue({} as never);

    expect(await isLivingPosterAvailable(target)).toBe(true);
  });

  it('should be false when the index is unavailable', async () => {
    vi.mocked(fetchLivingPosterIndex).mockResolvedValue(null);

    expect(await isLivingPosterAvailable(target)).toBe(false);
    expect(fetchLivingPoster).not.toHaveBeenCalled();
  });

  it('should be false when the index does not list the title', async () => {
    vi.mocked(fetchLivingPosterIndex).mockResolvedValue(index);

    expect(await isLivingPosterAvailable({ type: 'show', id: 10 })).toBe(false);
    expect(fetchLivingPoster).not.toHaveBeenCalled();
  });

  it('should be false when the poster file fails to load', async () => {
    vi.mocked(fetchLivingPosterIndex).mockResolvedValue(index);
    vi.mocked(fetchLivingPoster).mockResolvedValue(null);

    expect(await isLivingPosterAvailable(target)).toBe(false);
  });
});
