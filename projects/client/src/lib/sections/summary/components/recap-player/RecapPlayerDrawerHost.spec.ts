import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { SeasonRecapPublicResponseMock } from '$mocks/data/summary/season-recap/response/SeasonRecapPublicResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fireEvent, screen } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { of } from 'rxjs';
import { createRawSnippet } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RecapPlayerDrawerHost from './RecapPlayerDrawerHost.svelte';
import RecapPlayerPill from './RecapPlayerPill.svelte';

const { track } = vi.hoisted(() => ({ track: vi.fn() }));

vi.mock('$lib/features/analytics/useTrack.ts', () => ({
  useTrack: (event: string) => ({
    track: (data: unknown) => track(event, data),
  }),
}));

vi.mock(
  import('$lib/features/auth/stores/useUser.ts'),
  async (importOriginal) => {
    const { useUser } = await importOriginal();

    return {
      useUser: () =>
        ({
          ...useUser(),
          history: of({
            movies: new Map(),
            shows: new Map([
              [
                77,
                {
                  episodes: [1, 2, 3].map((episodeId) => ({
                    season: 1,
                    episode: episodeId,
                    episodeId,
                  })),
                },
              ],
            ]),
          }),
        }) as unknown as ReturnType<typeof useUser>,
    };
  },
);

const SHOW = {
  id: 77,
  slug: 'the-keeper',
  title: 'The Keeper',
  type: 'show',
  cover: { url: { medium: 'https://example.com/cover.jpg' } },
  logo: { url: { medium: 'https://example.com/logo.png' } },
} as unknown as ShowEntry;
const SEASONS = [
  { number: 1, episodes: { aired: 3, count: 3 } },
] as unknown as Season[];
const SCENES = {
  moments: [
    {
      point: 1,
      episode: { number: 2, title: 'The Lamp' },
      still: { url: 'https://media.trakt.tv/still.webp', x: 40, y: 30 },
    },
  ],
  standings: [],
};

const props = {
  show: SHOW,
  seasons: SEASONS,
  onClose: () => {},
  fallback: createRawSnippet(() => ({
    render: () => '<p>first version</p>',
  })),
};

const serve = (scenes: typeof SCENES | null) =>
  server.use(
    http.get('http://localhost/v3/shows/the-keeper/seasons/1/recap', () =>
      HttpResponse.json({ ...SeasonRecapPublicResponseMock, scenes }),
    ),
  );

describe('RecapPlayerDrawerHost', () => {
  beforeEach(() => track.mockClear());

  it('should list the events with their episode when the season has pictures', async () => {
    serve(SCENES);
    renderComponent(RecapPlayerDrawerHost, { props });

    expect(await screen.findByText(/The Lamp/)).toBeInTheDocument();
    expect(screen.queryByText('first version')).not.toBeInTheDocument();
  });

  it('should show the first version when the season has no pictures', async () => {
    serve(null);
    renderComponent(RecapPlayerDrawerHost, { props });

    expect(await screen.findByText('first version')).toBeInTheDocument();
  });

  it('should track the start and one finish when the recap is played', async () => {
    serve(SCENES);
    renderComponent(RecapPlayerDrawerHost, { props });

    await fireEvent.click(
      await screen.findByRole('button', { name: 'Play recap' }),
    );
    expect(track).toHaveBeenCalledWith(AnalyticsEvent.RecapStory, {
      action: 'start',
      from: 'season',
    });

    const dialog = await screen.findByRole('dialog', { name: /The Keeper/ });
    const toTheEnd = Array.from({ length: 20 }, () => 'ArrowRight');
    for (const key of [...toTheEnd, 'ArrowLeft', 'ArrowRight']) {
      await fireEvent.keyDown(dialog, { key });
    }

    const finishes = track.mock.calls.filter(
      ([event, data]) =>
        event === AnalyticsEvent.RecapStory && data.action === 'complete',
    );
    expect(finishes).toEqual([
      [AnalyticsEvent.RecapStory, { action: 'complete', from: 'season' }],
    ]);
  });
});

describe('RecapPlayerPill', () => {
  it('should open the recap when the season has pictures', async () => {
    serve(SCENES);
    renderComponent(RecapPlayerPill, { props });

    expect(await screen.findByText('Recap')).toBeInTheDocument();
  });

  it('should show the first pill when the season has no pictures', async () => {
    serve(null);
    renderComponent(RecapPlayerPill, { props });

    expect(await screen.findByText('first version')).toBeInTheDocument();
  });
});
