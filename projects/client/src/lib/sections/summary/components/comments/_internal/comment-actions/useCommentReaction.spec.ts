import { captureToasts } from '$test/beds/action-toast/captureToasts.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCommentReaction } from './useCommentReaction.ts';

describe('useCommentReaction', () => {
  beforeEach(() => {
    setAuthorization(true);
    server.use(
      http.all('http://localhost/*', ({ request }) =>
        request.method === 'GET' ? undefined : HttpResponse.error(),
      ),
    );
  });

  it('should show an error when adding a reaction fails', async () => {
    const { react } = await renderStore(() => useCommentReaction({ id: 1 }));

    const toasts = await captureToasts(() => react('love'));

    expect(toasts).toMatchObject([{ variant: 'error' }]);
  });

  it('should show an error when removing a reaction fails', async () => {
    const { remove } = await renderStore(() => useCommentReaction({ id: 1 }));

    const toasts = await captureToasts(() => remove());

    expect(toasts).toMatchObject([{ variant: 'error' }]);
  });
});
