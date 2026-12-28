import { captureToasts } from '$test/beds/action-toast/captureToasts.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { firstValueFrom } from 'rxjs';
import { streamingConnectionStatus } from './streamingConnectionStatus.ts';
import { useStreamingServicesActions } from './useStreamingServicesActions.ts';

vi.mock('$lib/features/confirmation/useConfirm.ts', () => ({
  useConfirm: () => ({
    confirm: ({ onConfirm }: { onConfirm: () => unknown }) => onConfirm,
  }),
}));

describe('useStreamingServicesActions', () => {
  beforeEach(() => {
    setAuthorization(true);
    server.use(
      http.all('http://localhost/*', ({ request }) =>
        request.method === 'GET' ? undefined : HttpResponse.error(),
      ),
    );
  });

  it('should show an error when a sync fails to start', async () => {
    const { sync } = await renderStore(() => useStreamingServicesActions());

    const toasts = await captureToasts(() => sync('netflix'));

    expect(toasts).toMatchObject([{ variant: 'error' }]);
  });

  it('should show an error when undoing a sync fails', async () => {
    const { undo } = await renderStore(() => useStreamingServicesActions());

    const toasts = await captureToasts(() =>
      undo({ id: 1, source: 'netflix' })(),
    );

    expect(toasts).toMatchObject([{ variant: 'error' }]);
  });

  it('should show an error when unlinking fails', async () => {
    const { unlink } = await renderStore(() => useStreamingServicesActions());

    const toasts = await captureToasts(() =>
      unlink({ id: 'netflix', name: 'Netflix' })(),
    );

    expect(toasts).toMatchObject([{ variant: 'error' }]);
  });

  it('should show the connection error when connecting fails', async () => {
    const { connect } = await renderStore(() => useStreamingServicesActions());

    await connect('netflix');

    expect(await firstValueFrom(streamingConnectionStatus)).toEqual({
      kind: 'error',
      serviceId: 'netflix',
    });
  });
});
