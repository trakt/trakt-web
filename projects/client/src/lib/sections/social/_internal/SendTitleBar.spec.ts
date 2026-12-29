import { ShareFriendsMappedMock } from '$mocks/data/shares/mapped/ShareFriendsMappedMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import SendTitleBar from './SendTitleBar.svelte';

const friend = ShareFriendsMappedMock[0]!.user;
const { trakt: id, slug } = MovieHereticResponseMock.ids;

const renderBar = (sharedKeys: ReadonlySet<string>) =>
  renderComponent(SendTitleBar, {
    props: { friend, sharedKeys, source: 'social-thread' },
  });

const openPanel = async () => {
  await userEvent.click(
    await screen.findByRole('button', { name: /^Send .+ a title$/ }),
  );
};

describe('SendTitleBar', () => {
  beforeEach(() => {
    setAuthorization(true);
    server.use(
      http.get('http://localhost/users/me/ratings', () =>
        HttpResponse.json([
          {
            rated_at: '2024-12-01T00:00:00.000Z',
            rating: 9,
            type: 'movie',
            movie: MovieHereticResponseMock,
          },
        ]),
      ),
    );
  });

  it('should send a highly rated title straight to the friend', async () => {
    const sent: unknown[] = [];
    server.use(
      http.post('http://localhost/v3/shares/send', async ({ request }) => {
        sent.push(await request.json());
        return HttpResponse.json({ sent: [friend.id], rejected: [] });
      }),
    );
    renderBar(new Set());

    await openPanel();
    await userEvent.click(
      await screen.findByRole('button', { name: /^Send Heretic to / }),
    );

    await waitFor(() => {
      expect(sent).toEqual([{ url: `/movies/${slug}`, user_ids: [friend.id] }]);
    });
  });

  it('should not suggest a title that is already in the thread', async () => {
    renderBar(new Set([`movie-${id}`]));

    await openPanel();

    await screen.findByRole('heading', { name: /^Send .+ a title$/ });
    await waitFor(() => {
      expect(
        screen.queryByRole('heading', { name: 'You rated these highly' }),
      ).toBeNull();
    });
    expect(screen.queryByRole('button', { name: /^Send Heretic/ })).toBeNull();
  });
});
