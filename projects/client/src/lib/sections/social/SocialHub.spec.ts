import { goto } from '$app/navigation';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { toUserSlug } from '$lib/utils/profile/toUserSlug.ts';
import { ShareFriendsMappedMock } from '$mocks/data/shares/mapped/ShareFriendsMappedMock.ts';
import { server } from '$mocks/server.ts';
import { ShareTitlesMappedMock } from '$mocks/data/shares/mapped/ShareTitlesMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SocialHub from './SocialHub.svelte';

const { track, useTrack } = vi.hoisted(() => {
  const track = vi.fn();
  return { track, useTrack: vi.fn(() => ({ track })) };
});

vi.mock('$lib/features/analytics/useTrack.ts', () => ({ useTrack }));

const [withShares] = ShareFriendsMappedMock;

const renderHub = (props: { slug?: string } = {}) =>
  renderComponent(SocialHub, { props, withFilters: true });

const serveMatch = (resolver: () => Response) =>
  server.use(http.get('http://localhost/v3/users/:slug/match', resolver));

const matchOf = (score: number) => ({
  score,
  breakdown: { subgenres: score, favorites: score },
  shared: { subgenres: [], favorites: { movies: [], shows: [] } },
});

describe('SocialHub', () => {
  beforeEach(() => {
    setAuthorization(true);
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    window.history.pushState({}, '', '/');
    vi.mocked(goto).mockClear();
    track.mockClear();
  });

  it('should list the friends with their unread count', async () => {
    renderHub();

    await waitFor(() => {
      expect(
        screen.getByRole('link', { name: withShares!.user.name.full }),
      ).toBeInTheDocument();
    });
    expect(
      screen.getByText(String(withShares!.unreadCount)),
    ).toBeInTheDocument();
  });

  it('should open the shares with a friend', async () => {
    renderHub({ slug: toUserSlug(withShares!.user) });

    await waitFor(() => {
      expect(screen.getByText('Severance')).toBeInTheDocument();
    });
    expect(screen.getByText('Not opened yet')).toBeInTheDocument();
  });

  it('should show the empty state when nobody shared anything', async () => {
    server.use(
      http.get('http://localhost/v3/shares/friends', () =>
        HttpResponse.json([]),
      ),
    );

    renderHub();

    await waitFor(() => {
      expect(screen.getByText('No shares yet')).toBeInTheDocument();
    });
  });

  it('should list the friends by default', async () => {
    renderHub();

    expect(await screen.findByRole('radio', { name: 'Friends' })).toBeChecked();
    expect(screen.queryByText('Dune')).toBeNull();
  });

  it('should keep the chosen view in the url', async () => {
    renderHub();

    await userEvent.click(
      await screen.findByRole('radio', { name: 'Shared with you' }),
    );

    const [url] = vi.mocked(goto).mock.calls.at(-1)!;
    expect(String(url)).toContain('list=titles');
  });

  it('should track the view the user switches to', async () => {
    renderHub();

    await userEvent.click(
      await screen.findByRole('radio', { name: 'Shared with you' }),
    );

    expect(useTrack).toHaveBeenCalledWith(AnalyticsEvent.SocialView);
    expect(track).toHaveBeenCalledOnce();
    expect(track).toHaveBeenCalledWith({ view: 'titles' });
  });

  it('should not track the view on first load', async () => {
    window.history.pushState({}, '', '/social?list=titles');

    renderHub();

    await screen.findByRole('link', { name: 'Dune' });

    expect(track).not.toHaveBeenCalled();
  });

  it('should not track picking the view that is already open', async () => {
    renderHub();

    await userEvent.click(
      await screen.findByRole('radio', { name: 'Friends' }),
    );

    expect(track).not.toHaveBeenCalled();
  });

  it('should list one row per shared title in the titles view', async () => {
    window.history.pushState({}, '', '/social?list=titles');

    renderHub();

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Dune' })).toBeInTheDocument();
    });
    expect(
      screen.getByRole('radio', { name: 'Shared with you' }),
    ).toBeChecked();
    expect(screen.getAllByRole('link')).toHaveLength(
      ShareTitlesMappedMock.length,
    );
  });

  it('should open a received title with the share code of the sender', async () => {
    window.history.pushState({}, '', '/social?list=titles');

    renderHub();

    const link = await screen.findByRole('link', { name: 'Dune' });

    expect(link.getAttribute('href')).toContain('share=');
  });

  it('should open a title that was only sent without a share code', async () => {
    window.history.pushState({}, '', '/social?list=titles');

    renderHub();

    const link = await screen.findByRole('link', { name: 'The Bear' });

    expect(link.getAttribute('href')).not.toContain('share=');
  });

  it('should show an empty state when no title was shared', async () => {
    window.history.pushState({}, '', '/social?list=titles');
    server.use(
      http.get('http://localhost/v3/shares/titles', () =>
        HttpResponse.json([]),
      ),
    );

    renderHub();

    await waitFor(() => {
      expect(
        screen.getByText('Nothing shared with you yet'),
      ).toBeInTheDocument();
    });
  });

  describe('taste match', () => {
    const slug = toUserSlug(withShares!.user);

    it('should show the score with its label', async () => {
      serveMatch(() => HttpResponse.json(matchOf(78)));

      renderHub({ slug });

      const pill = await screen.findByRole('link', { name: /Co-stars/ });

      expect(pill).toHaveTextContent('78%');
      expect(pill).toHaveTextContent('Co-stars');
    });

    it('should open the match drawer without losing the list', async () => {
      window.history.pushState({}, '', `/social/${slug}?list=titles`);
      serveMatch(() => HttpResponse.json(matchOf(78)));

      renderHub({ slug });

      const pill = await screen.findByRole('link', { name: /Co-stars/ });
      const href = new URL(pill.getAttribute('href')!, window.location.href);

      expect(href.searchParams.get('view')).toBe('match');
      expect(href.searchParams.get('list')).toBe('titles');
    });

    it('should show nothing when the match is empty', async () => {
      serveMatch(() => HttpResponse.json(matchOf(0)));

      renderHub({ slug });

      await screen.findByText('Severance');
      await waitFor(() => {
        expect(screen.queryByRole('status')).toBeNull();
      });
      expect(screen.queryByText(/^\d+%$/)).toBeNull();
    });

    it('should link the name to the profile', async () => {
      renderHub({ slug });

      const name = await screen.findByRole('link', {
        name: withShares!.user.name.full,
      });

      expect(name).toHaveAttribute('href', `/profile/${slug}`);
      expect(screen.queryByRole('link', { name: 'Profile' })).toBeNull();
    });
  });
});
