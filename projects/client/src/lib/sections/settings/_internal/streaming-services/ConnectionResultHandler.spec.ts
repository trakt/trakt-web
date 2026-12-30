import { goto } from '$app/navigation';
import * as invalidator from '$lib/features/query/invalidateActions.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { waitFor } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ConnectionResultHandler from './ConnectionResultHandler.svelte';
import { pendingStreamingConnection } from './pendingStreamingConnection.ts';
import { streamingConnectionStatus } from './streamingConnectionStatus.ts';

const REFRESH_URL =
  'http://localhost/younify/users/refresh/:serviceId/:allData';

describe('component: ConnectionResultHandler', () => {
  const onRefresh = vi.fn();

  const openResult = (search: string) => {
    window.history.replaceState(
      {},
      '',
      `/settings/streaming-services${search}`,
    );
    renderComponent(ConnectionResultHandler, { props: {} });
  };

  beforeEach(() => {
    localStorage.clear();
    setAuthorization(true);
    onRefresh.mockClear();
    vi.mocked(goto).mockClear();
    streamingConnectionStatus.set(null);
    server.use(
      http.post(REFRESH_URL, ({ params }) => {
        onRefresh(params.serviceId);
        return new HttpResponse(null, { status: 201 });
      }),
      http.post('http://localhost/users/settings', () => HttpResponse.json({})),
    );
  });

  afterEach(() => {
    window.history.replaceState({}, '', '/');
  });

  it('should confirm and sync a connection started here', async () => {
    pendingStreamingConnection.start('netflix');

    openResult('?connection=connected&service=hulu');

    await waitFor(() => expect(onRefresh).toHaveBeenCalledWith('netflix'));
    expect(streamingConnectionStatus.value).toEqual({
      kind: 'connected',
      serviceId: 'netflix',
    });
  });

  it('should ignore a connection that was not started here', async () => {
    openResult('?connection=connected&service=netflix');

    await waitFor(() => expect(goto).toHaveBeenCalledOnce());
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(streamingConnectionStatus.value).toBeNull();
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it('should refresh the services when the connection was not started here', async () => {
    const invalidateActionsSpy = vi.spyOn(invalidator, 'invalidateActions');

    openResult('?connection=connected&service=netflix');

    await waitFor(() =>
      expect(invalidateActionsSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          actions: [InvalidateAction.StreamingSync.Connection],
        }),
      ),
    );
  });

  it.each(['cancelled', 'error', 'expired'])(
    'should still report a connection that ended as %s',
    async (kind) => {
      openResult(`?connection=${kind}&service=netflix`);

      await waitFor(() =>
        expect(streamingConnectionStatus.value).toEqual({
          kind,
          serviceId: 'netflix',
        }),
      );
      expect(onRefresh).not.toHaveBeenCalled();
    },
  );
});
