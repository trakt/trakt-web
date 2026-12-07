import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { sendSharesRequest } from './sendSharesRequest.ts';

const SEND_URL = 'http://localhost/v3/shares/send';
const BODY = { url: '/movies/dune-2021', userIds: [1, 2] };

describe('sendSharesRequest', () => {
  it('should post the url and the friends', async () => {
    const bodies: unknown[] = [];
    server.use(
      http.post(SEND_URL, async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json({ sent: [1, 2], rejected: [] });
      }),
    );

    const outcome = await sendSharesRequest({ body: BODY });

    expect(bodies).to.deep.equal([
      { url: '/movies/dune-2021', user_ids: [1, 2] },
    ]);
    expect(outcome).to.deep.equal({
      status: 'sent',
      sent: [1, 2],
      rejected: 0,
    });
  });

  it('should count the friends that could not receive it', async () => {
    server.use(
      http.post(SEND_URL, () =>
        HttpResponse.json({ sent: [1], rejected: [2] }),
      ),
    );

    const outcome = await sendSharesRequest({ body: BODY });

    expect(outcome).to.deep.equal({
      status: 'sent',
      sent: [1],
      rejected: 1,
    });
  });

  it('should report friends that cannot receive when nobody got it', async () => {
    server.use(
      http.post(SEND_URL, () =>
        HttpResponse.json({ sent: [], rejected: [1, 2] }),
      ),
    );

    const outcome = await sendSharesRequest({ body: BODY });

    expect(outcome).to.deep.equal({ status: 'not-friends' });
  });

  it('should report the daily limit when the server answers 420', async () => {
    server.use(
      http.post(SEND_URL, () =>
        HttpResponse.json(
          { error: 'share_send_limit' },
          { status: 420, headers: { 'X-Account-Limit': '50' } },
        ),
      ),
    );

    const outcome = await sendSharesRequest({ body: BODY });

    expect(outcome).to.deep.equal({ status: 'limit-reached', limit: 50 });
  });

  it('should report friends that cannot receive when the server answers 403 not_friends', async () => {
    server.use(
      http.post(SEND_URL, () =>
        HttpResponse.json({ error: 'not_friends' }, { status: 403 }),
      ),
    );

    const outcome = await sendSharesRequest({ body: BODY });

    expect(outcome).to.deep.equal({ status: 'not-friends' });
  });

  it('should fail when the server answers 400 for too many friends', async () => {
    server.use(
      http.post(SEND_URL, () =>
        HttpResponse.json({ error: 'invalid_request_body' }, { status: 400 }),
      ),
    );

    const outcome = await sendSharesRequest({ body: BODY });

    expect(outcome).to.deep.equal({ status: 'failed' });
  });

  it('should fail when the account is not a VIP anymore', async () => {
    server.use(
      http.post(SEND_URL, () =>
        HttpResponse.json({ error: 'vip_required' }, { status: 403 }),
      ),
    );

    const outcome = await sendSharesRequest({ body: BODY });

    expect(outcome).to.deep.equal({ status: 'failed' });
  });
});
