import { captureToasts } from '$test/beds/action-toast/captureToasts.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useRevokeConnectedApp } from './useRevokeConnectedApp.ts';

vi.mock('$lib/features/confirmation/useConfirm.ts', () => ({
  useConfirm: () => ({
    confirm: ({ onConfirm }: { onConfirm: () => unknown }) => onConfirm,
  }),
}));

describe('useRevokeConnectedApp', () => {
  beforeEach(() => {
    setAuthorization(true);
    server.use(
      http.all('http://localhost/*', ({ request }) =>
        request.method === 'GET' ? undefined : HttpResponse.error(),
      ),
    );
  });

  it('should show an error when the connection drops', async () => {
    const { revoke } = await renderStore(() => useRevokeConnectedApp());

    const toasts = await captureToasts(() => revoke({ id: 1, name: 'App' })());

    expect(toasts).toMatchObject([{ variant: 'error' }]);
  });
});
