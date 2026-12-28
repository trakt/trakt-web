import { captureToasts } from '$test/beds/action-toast/captureToasts.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { useRestore } from './useRestore.ts';

describe('useRestore', () => {
  beforeEach(() => {
    setAuthorization(true);
    server.use(
      http.all('http://localhost/*', ({ request }) =>
        request.method === 'GET' ? undefined : HttpResponse.error(),
      ),
    );
  });

  it('should show an error when the connection drops', async () => {
    const { restore } = await renderStore(() => useRestore({ ids: [1] }));

    const toasts = await captureToasts(() => restore());

    expect(toasts).toMatchObject([{ variant: 'error' }]);
  });
});
