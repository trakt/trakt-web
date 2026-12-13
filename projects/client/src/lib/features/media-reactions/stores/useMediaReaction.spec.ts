import { MediaReactionSchema } from '$lib/requests/models/MediaReaction.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useMediaReaction } from './useMediaReaction.ts';

const { track } = vi.hoisted(() => ({ track: vi.fn() }));

vi.mock('$lib/features/analytics/useTrack.ts', () => ({
  useTrack: () => ({ track }),
}));

const REACTIONS_URL = 'http://localhost/v3/movies/dune-2021/reactions/*';
const TARGET = { type: 'movie', slug: 'dune-2021' } as const;
const reaction = MediaReactionSchema.options[0];

describe('useMediaReaction', () => {
  beforeEach(() => {
    setAuthorization(true);
    track.mockClear();
    server.use(
      http.put(REACTIONS_URL, () => new HttpResponse(null, { status: 201 })),
      http.delete(REACTIONS_URL, () => new HttpResponse(null, { status: 204 })),
    );
  });

  it('should track where a reaction was added', async () => {
    const { react } = await renderStore(() => useMediaReaction());

    await react({ ...TARGET, reaction, source: 'watchlist-prompt' });

    expect(track).toHaveBeenCalledWith({
      action: 'add',
      type: 'movie',
      source: 'watchlist-prompt',
    });
  });

  it('should track where a reaction was removed', async () => {
    const { remove } = await renderStore(() => useMediaReaction());

    await remove({ ...TARGET, ids: [1], source: 'watched-prompt' });

    expect(track).toHaveBeenCalledWith({
      action: 'remove',
      type: 'movie',
      source: 'watched-prompt',
    });
  });

  it('should leave the source out when there is none', async () => {
    const { react } = await renderStore(() => useMediaReaction());

    await react({ ...TARGET, reaction });

    expect(track).toHaveBeenCalledWith({ action: 'add', type: 'movie' });
  });
});
