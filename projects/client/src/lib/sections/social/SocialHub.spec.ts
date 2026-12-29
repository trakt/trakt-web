import { goto } from '$app/navigation';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { time } from '$lib/utils/timing/time.ts';
import { toUserSlug } from '$lib/utils/profile/toUserSlug.ts';
import { ShareFriendsMappedMock } from '$mocks/data/shares/mapped/ShareFriendsMappedMock.ts';
import { ShareFriendsResponseMock } from '$mocks/data/shares/response/ShareFriendsResponseMock.ts';
import { server } from '$mocks/server.ts';
import { ShareTitlesMappedMock } from '$mocks/data/shares/mapped/ShareTitlesMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toShareTargetView } from './_internal/toShareTargetView.ts';
import SocialHub from './SocialHub.svelte';

const { track, useTrack } = vi.hoisted(() => {
  const track = vi.fn();
  return { track, useTrack: vi.fn(() => ({ track })) };
});

vi.mock('$lib/features/analytics/useTrack.ts', () => ({ useTrack }));

const RETRIES_TIMEOUT = time.seconds(15);

const [withShares] = ShareFriendsMappedMock;

describe('SocialHub', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  afterEach(() => {
    window.history.pushState({}, '', '/');
    vi.mocked(goto).mockClear();
    track.mockClear();
  });

  it('should list the friends with their unread count', async () => {
    renderComponent(SocialHub, { props: {} });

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
    renderComponent(SocialHub, {
      props: { slug: toUserSlug(withShares!.user) },
    });

    await waitFor(() => {
      expect(screen.getByText('Severance')).toBeInTheDocument();
    });
    expect(screen.getByText('Not opened yet')).toBeInTheDocument();
  });

  it('should show the empty state without friends', async () => {
    server.use(
      http.get('http://localhost/v3/shares/friends', () =>
        HttpResponse.json([]),
      ),
    );

    renderComponent(SocialHub, { props: {} });

    await waitFor(() => {
      expect(screen.getByText('No friends here yet')).toBeInTheDocument();
    });
  });

  it('should list the friends by default', async () => {
    renderComponent(SocialHub, { props: {} });

    expect(await screen.findByRole('radio', { name: 'Friends' })).toBeChecked();
    expect(screen.queryByText('Dune')).toBeNull();
  });

  it('should keep the chosen view in the url', async () => {
    renderComponent(SocialHub, { props: {} });

    await userEvent.click(await screen.findByRole('radio', { name: 'Titles' }));

    const [url] = vi.mocked(goto).mock.calls.at(-1)!;
    expect(String(url)).toContain('view=titles');
  });

  it('should track the view the user switches to', async () => {
    renderComponent(SocialHub, { props: {} });

    await userEvent.click(await screen.findByRole('radio', { name: 'Titles' }));

    expect(useTrack).toHaveBeenCalledWith(AnalyticsEvent.SocialView);
    expect(track).toHaveBeenCalledOnce();
    expect(track).toHaveBeenCalledWith({ view: 'titles' });
  });

  it('should not track the view on first load', async () => {
    window.history.pushState({}, '', '/social?view=titles');

    renderComponent(SocialHub, { props: {} });

    await screen.findByRole('link', { name: 'Dune' });

    expect(track).not.toHaveBeenCalled();
  });

  it('should not track picking the view that is already open', async () => {
    renderComponent(SocialHub, { props: {} });

    await userEvent.click(
      await screen.findByRole('radio', { name: 'Friends' }),
    );

    expect(track).not.toHaveBeenCalled();
  });

  it('should list every shared title in the titles view', async () => {
    window.history.pushState({}, '', '/social?view=titles');

    renderComponent(SocialHub, { props: {} });

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Dune' })).toBeInTheDocument();
    });
    expect(screen.getByRole('radio', { name: 'Titles' })).toBeChecked();
    for (const { target } of ShareTitlesMappedMock) {
      expect(
        screen.getByRole('link', { name: toShareTargetView(target).title }),
      ).toBeInTheDocument();
    }
  });

  it('should open a received title with the share code of the sender', async () => {
    window.history.pushState({}, '', '/social?view=titles');

    renderComponent(SocialHub, { props: {} });

    const link = await screen.findByRole('link', { name: 'Dune' });

    expect(link.getAttribute('href')).toContain('share=');
  });

  it('should open a title that was only sent without a share code', async () => {
    window.history.pushState({}, '', '/social?view=titles');

    renderComponent(SocialHub, { props: {} });

    const link = await screen.findByRole('link', { name: 'The Bear' });

    expect(link.getAttribute('href')).not.toContain('share=');
  });

  it('should show an empty state when no title was shared', async () => {
    window.history.pushState({}, '', '/social?view=titles');
    server.use(
      http.get('http://localhost/v3/shares/titles', () =>
        HttpResponse.json([]),
      ),
    );

    renderComponent(SocialHub, { props: {} });

    await waitFor(() => {
      expect(screen.getByText('Nothing sent to you yet')).toBeInTheDocument();
    });
  });

  it(
    'should keep a failed thread inside its own pane',
    async () => {
      server.use(
        http.get(
          'http://localhost/v3/shares/friends/:id',
          () => new HttpResponse(null, { status: 500 }),
        ),
      );

      renderComponent(SocialHub, {
        props: { slug: toUserSlug(withShares!.user) },
      });

      expect(
        await screen.findByText(
          'This thread did not load',
          {},
          { timeout: RETRIES_TIMEOUT },
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /retry/i }),
      ).toBeInTheDocument();
    },
    RETRIES_TIMEOUT,
  );

  it('should suggest sending a first title when nothing was shared', async () => {
    server.use(
      http.get('http://localhost/v3/shares/friends', () =>
        HttpResponse.json(
          ShareFriendsResponseMock.map((friend) => ({
            ...friend,
            last_shared_at: null,
            unread_count: 0,
          })),
        ),
      ),
    );

    renderComponent(SocialHub, { props: {} });

    expect(await screen.findByText('Send your first one')).toBeInTheDocument();
  });
});
