import { UserFollowersResponseMock } from '$mocks/data/users/response/UserFollowersResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SaveListDrawer from './SaveListDrawer.svelte';

const FOLLOWERS_URL = 'http://localhost/users/tequila_sunset/followers';

const createList = async (followers: unknown[]) => {
  const onFollowers = vi.fn();
  const onClose = vi.fn();
  const user = userEvent.setup();
  server.use(
    http.get(FOLLOWERS_URL, () => {
      onFollowers();
      return HttpResponse.json(followers);
    }),
  );
  renderComponent(SaveListDrawer, { props: { type: 'create', onClose } });

  await user.type(await screen.findByPlaceholderText(/name/i), 'Movie night');
  await waitFor(() => expect(onFollowers).toHaveBeenCalled());
  await user.click(screen.getByRole('button', { name: /create/i }));

  return { onClose, user };
};

describe('SaveListDrawer', () => {
  beforeEach(() => {
    setAuthorization(true);
    server.use(
      http.post('http://localhost/users/me/lists', () =>
        HttpResponse.json(
          { ids: { trakt: 42, slug: 'movie-night' } },
          { status: 201 },
        ),
      ),
    );
  });

  it('should offer collaborators after creating a list', async () => {
    const { onClose, user } = await createList(UserFollowersResponseMock);

    await user.click(
      await screen.findByRole('button', { name: 'Add collaborators' }),
    );

    expect(await screen.findByText('Manage Collaborators')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('should just close for members without followers', async () => {
    const { onClose } = await createList([]);

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(screen.queryByText('Add collaborators')).toBeNull();
  });

  it('should stay open when the server refuses the list', async () => {
    const onPost = vi.fn();
    server.use(
      http.post('http://localhost/users/me/lists', () => {
        onPost();
        return new HttpResponse(null, { status: 500 });
      }),
    );
    const { onClose } = await createList([]);

    await waitFor(() => expect(onPost).toHaveBeenCalled());
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /create/i })).toBeEnabled(),
    );
    expect(onClose).not.toHaveBeenCalled();
  });
});
