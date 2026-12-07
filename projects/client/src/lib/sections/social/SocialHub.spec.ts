import { toUserSlug } from '$lib/utils/profile/toUserSlug.ts';
import { ShareFriendsMappedMock } from '$mocks/data/shares/mapped/ShareFriendsMappedMock.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import SocialHub from './SocialHub.svelte';

const [withShares] = ShareFriendsMappedMock;

describe('SocialHub', () => {
  beforeEach(() => {
    setAuthorization(true);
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

  it('should show the empty state when nobody shared anything', async () => {
    server.use(
      http.get('http://localhost/v3/shares/friends', () =>
        HttpResponse.json([]),
      ),
    );

    renderComponent(SocialHub, { props: {} });

    await waitFor(() => {
      expect(screen.getByText('No shares yet')).toBeInTheDocument();
    });
  });
});
