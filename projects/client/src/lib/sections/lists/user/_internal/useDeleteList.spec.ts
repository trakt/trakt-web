import { captureToasts } from '$test/beds/action-toast/captureToasts.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { useDeleteList } from './useDeleteList.ts';

describe('useDeleteList', () => {
  beforeEach(() => {
    setAuthorization(true);
    server.use(
      http.all('http://localhost/*', ({ request }) =>
        request.method === 'GET' ? undefined : HttpResponse.error(),
      ),
    );
  });

  it('should show an error when the connection drops', async () => {
    const list = {
      slug: 'my-list',
      user: { slug: 'harry' },
    } as MediaListSummary;
    const { deleteList } = await renderStore(() => useDeleteList(list));

    const toasts = await captureToasts(() => deleteList());

    expect(toasts).toMatchObject([{ variant: 'error' }]);
  });
});
