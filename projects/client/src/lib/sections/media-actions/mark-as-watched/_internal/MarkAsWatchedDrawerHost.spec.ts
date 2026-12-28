import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MarkAsWatchedDrawerHost from './MarkAsWatchedDrawerHost.svelte';

describe('MarkAsWatchedDrawerHost', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should let the user try again when the server refuses', async () => {
    const user = userEvent.setup();
    const onPost = vi.fn();
    const onClose = vi.fn();
    server.use(
      http.post('http://localhost/sync/history', () => {
        onPost();
        return new HttpResponse(null, { status: 500 });
      }),
    );
    renderComponent(MarkAsWatchedDrawerHost, {
      props: {
        title: MovieHereticMappedMock.title,
        type: 'movie',
        media: MovieHereticMappedMock,
        onClose,
      },
    });

    await user.click(await screen.findByText('Just now'));
    await waitFor(() => expect(onPost).toHaveBeenCalledOnce());

    await waitFor(async () => {
      await user.click(screen.getByText('Just now'));
      expect(onPost).toHaveBeenCalledTimes(2);
    });
    expect(onClose).not.toHaveBeenCalled();
  });
});
