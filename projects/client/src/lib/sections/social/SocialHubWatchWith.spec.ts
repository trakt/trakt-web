import { goto } from '$app/navigation';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { toUserSlug } from '$lib/utils/profile/toUserSlug.ts';
import { ShareFriendsMappedMock } from '$mocks/data/shares/mapped/ShareFriendsMappedMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SocialHub from './SocialHub.svelte';

const { track, layout, hub } = vi.hoisted(() => ({
  track: vi.fn(),
  layout: { isSplit: true },
  hub: { hasWatchWith: true },
}));

vi.mock('$lib/features/analytics/useTrack.ts', () => ({
  useTrack: (event: string) => ({
    track: (payload: unknown) => track(event, payload),
  }),
}));
vi.mock('$lib/stores/css/useMedia.ts', async (original) => ({
  ...(await original<object>()),
  useMedia: () => of(layout.isSplit),
}));
vi.mock('../watch-with/useWatchWith.ts', () => ({
  useWatchWith: () => ({ isActive: of(hub.hasWatchWith) }),
}));

const [viewed, other] = ShareFriendsMappedMock.map(({ user }) => ({
  slug: toUserSlug(user),
  name: user.name.full,
}));

const lastUrl = () => {
  const [url] = vi.mocked(goto).mock.calls.at(-1)!;
  return new URL(String(url), 'http://localhost');
};

describe('SocialHub: Watch with', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    setAuthorization(true);
    server.use(
      http.get('http://localhost/users/me/friends', () =>
        HttpResponse.json(
          [viewed!, other!].map(({ slug, name }, index) => ({
            friends_at: '2026-01-01T00:00:00.000Z',
            user: {
              username: slug,
              private: false,
              name,
              vip: true,
              ids: { slug, trakt: index + 1 },
            },
          })),
        ),
      ),
      http.get('http://localhost/v3/recommendations/together', () =>
        HttpResponse.json({ items: [] }),
      ),
    );
  });

  afterEach(() => {
    window.history.pushState({}, '', '/');
    vi.mocked(goto).mockClear();
    track.mockClear();
    layout.isSplit = true;
    hub.hasWatchWith = true;
  });

  const openAt = (url: string, slug?: string) => {
    window.history.pushState({}, '', url);
    renderComponent(SocialHub, { props: { slug } });
  };

  it('should leave the tab out while the feature is off', async () => {
    hub.hasWatchWith = false;
    openAt('/social?view=watch-with');

    expect(await screen.findByRole('radio', { name: 'Friends' })).toBeChecked();
    expect(screen.queryByRole('radio', { name: 'Watch with' })).toBeNull();
  });

  it('should start with the friend whose shares are open', async () => {
    openAt(`/social/${viewed!.slug}`, viewed!.slug);
    await screen.findAllByText(viewed!.name);

    await userEvent.click(screen.getByRole('radio', { name: 'Watch with' }));

    expect(lastUrl().searchParams.get('view')).toBe('watch-with');
    expect(lastUrl().searchParams.get('with')).toBe(viewed!.slug);
    expect(track).toHaveBeenCalledWith(AnalyticsEvent.WatchWithOpen, {
      source: 'social',
    });
  });

  it('should go back to the shares of the first picked friend', async () => {
    openAt(`/social?view=watch-with&with=${other!.slug},${viewed!.slug}`);
    await screen.findByRole('button', { name: other!.name });

    await userEvent.click(screen.getByRole('radio', { name: 'Friends' }));

    expect(lastUrl().pathname).toBe(`/social/${other!.slug}`);
    expect(lastUrl().search).toBe('');
  });

  it('should drop the picks from the url of the other tabs', async () => {
    openAt(`/social?view=watch-with&with=${viewed!.slug}&type=movie`);

    await userEvent.click(await screen.findByRole('radio', { name: 'Titles' }));

    expect(lastUrl().search).toBe('?view=titles');
  });

  it('should add and remove friends next to the results', async () => {
    openAt(`/social?view=watch-with&with=${viewed!.slug}`);

    await userEvent.click(
      await screen.findByRole('button', { name: other!.name }),
    );
    expect(lastUrl().searchParams.get('with')).toBe(
      `${viewed!.slug},${other!.slug}`,
    );

    await userEvent.click(screen.getByRole('button', { name: viewed!.name }));
    expect(lastUrl().searchParams.get('with')).toBeNull();
  });

  it('should only mark friends as picked on a small screen', async () => {
    layout.isSplit = false;
    openAt('/social?view=watch-with');

    await userEvent.click(
      await screen.findByRole('button', { name: viewed!.name }),
    );

    expect(lastUrl().searchParams.get('picked')).toBe(viewed!.slug);
    expect(lastUrl().searchParams.get('with')).toBeNull();
  });

  it('should show the results instead of the tabs on a small screen', async () => {
    layout.isSplit = false;
    openAt(`/social?view=watch-with&with=${viewed!.slug}`);

    await waitFor(() => {
      expect(screen.getByText('Nothing to suggest yet')).toBeInTheDocument();
    });
    expect(screen.queryByRole('radio', { name: 'Friends' })).toBeNull();
  });

  it('should track the place and type of an opened pick', async () => {
    const reasons = { on_watchlist: [], loved_by: [], because: [] };
    server.use(
      http.get('http://localhost/v3/recommendations/together', () =>
        HttpResponse.json({
          items: [
            { type: 'movie', movie: MovieHereticResponseMock, ...reasons },
            { type: 'show', show: ShowSiloResponseMock, ...reasons },
          ],
        }),
      ),
    );
    openAt(`/social?view=watch-with&with=${viewed!.slug}`);

    await userEvent.click(
      await screen.findByRole('link', {
        name: new RegExp(MovieHereticResponseMock.title),
      }),
    );
    expect(track).toHaveBeenLastCalledWith(AnalyticsEvent.WatchWithResult, {
      position: '1',
      type: 'movie',
    });

    await userEvent.click(
      screen.getByRole('link', {
        name: new RegExp(ShowSiloResponseMock.title),
      }),
    );
    expect(track).toHaveBeenLastCalledWith(AnalyticsEvent.WatchWithResult, {
      position: '2',
      type: 'show',
    });
  });

  it('should offer Watch with even when nobody shared anything', async () => {
    server.use(
      http.get('http://localhost/v3/shares/friends', () =>
        HttpResponse.json([]),
      ),
    );
    openAt('/social');

    expect(await screen.findByText('No friends here yet')).toBeInTheDocument();
    expect(
      screen.getByRole('radio', { name: 'Watch with' }),
    ).toBeInTheDocument();
  });
});
