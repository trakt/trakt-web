import { actionToastStore } from '$lib/features/action-toast/_internal/actionToastStore.ts';
import type { ActionToast } from '$lib/features/action-toast/models/ActionToast.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { server } from '$mocks/server.ts';
import { captureInvalidations } from '$test/beds/query/captureInvalidations.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSendShares } from './useSendShares.ts';

const SEND_URL = 'http://localhost/v3/shares/send';

const alex = {
  id: 1,
  username: 'alex',
  name: { full: 'Alex', first: 'Alex', last: '' },
};
const PARAMS = {
  url: '/movies/dune-2021',
  source: 'watchlist-prompt',
  friends: [alex] as never,
};

const currentToast = () => {
  let toast: ActionToast | null = null;
  actionToastStore.subscribe((value) => (toast = value)).unsubscribe();
  return toast as ActionToast | null;
};

describe('useSendShares', () => {
  beforeEach(() => {
    setAuthorization(true);
    actionToastStore.dismiss();
  });

  it('should resolve to true and confirm when everyone received it', async () => {
    server.use(
      http.post(SEND_URL, () => HttpResponse.json({ sent: [1], rejected: [] })),
    );
    const { sendShares } = await renderStore(() => useSendShares());

    expect(await sendShares(PARAMS)).toBe(true);
    expect(currentToast()?.message).toBe('Sent to Alex');
  });

  it('should invalidate the shares after a send', async () => {
    server.use(
      http.post(SEND_URL, () => HttpResponse.json({ sent: [1], rejected: [] })),
    );
    const { sendShares } = await renderStore(() => useSendShares());

    const invalidations = await captureInvalidations(() => sendShares(PARAMS));

    expect(invalidations).toContain(InvalidateAction.Share.Send);
  });

  it('should show a calm message and stay open on the daily limit (420)', async () => {
    server.use(
      http.post(
        SEND_URL,
        () =>
          new HttpResponse(JSON.stringify({ error: 'share_send_limit' }), {
            status: 420,
            headers: { 'X-Account-Limit': '50' },
          }),
      ),
    );
    const { sendShares } = await renderStore(() => useSendShares());

    expect(await sendShares(PARAMS)).toBe(false);

    const toast = currentToast();
    expect(toast?.variant).toBe('error');
    expect(toast?.message).toContain('50');
  });

  it('should show the failure message on an invalid request (400)', async () => {
    server.use(
      http.post(SEND_URL, () =>
        HttpResponse.json({ error: 'invalid_request_body' }, { status: 400 }),
      ),
    );
    const { sendShares } = await renderStore(() => useSendShares());

    expect(await sendShares(PARAMS)).toBe(false);
    expect(currentToast()?.message).toBe("Couldn't send. Try again.");
  });
});
