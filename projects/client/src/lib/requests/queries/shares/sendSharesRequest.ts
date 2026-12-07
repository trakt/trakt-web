import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import type { ShareSendOutcome } from '$lib/requests/models/ShareSendOutcome.ts';
import { z } from 'zod';

type SendSharesParams = {
  body: { url: string; userIds: ReadonlyArray<number> };
} & ApiParams;

const SendSharesResponseSchema = z.object({
  sent: z.array(z.number()),
  rejected: z.array(z.number()),
});

const SEND_LIMIT_STATUS = 420;
const FORBIDDEN_STATUS = 403;
const NOT_FRIENDS_ERROR = 'not_friends';

async function isNotFriendsError(response: Response) {
  const payload: unknown = await response.json().catch(() => null);

  return (
    payload != null &&
    typeof payload === 'object' &&
    'error' in payload &&
    payload.error === NOT_FRIENDS_ERROR
  );
}

export async function sendSharesRequest({
  fetch,
  body,
}: SendSharesParams): Promise<ShareSendOutcome> {
  const response = await rawApiFetch({
    fetch,
    path: '/v3/shares/send',
    init: {
      method: 'POST',
      body: JSON.stringify({ url: body.url, user_ids: body.userIds }),
      headers: { 'content-type': 'application/json' },
    },
  });

  if (response.status === SEND_LIMIT_STATUS) {
    return {
      status: 'limit-reached',
      limit: Number(response.headers.get('X-Account-Limit')),
    };
  }

  if (response.status === FORBIDDEN_STATUS) {
    return (await isNotFriendsError(response))
      ? { status: 'not-friends' }
      : { status: 'failed' };
  }

  if (!response.ok) return { status: 'failed' };

  const parsed = SendSharesResponseSchema.safeParse(
    await response.json().catch(() => null),
  );

  if (!parsed.success) return { status: 'failed' };
  if (parsed.data.sent.length === 0) return { status: 'not-friends' };

  return {
    status: 'sent',
    sent: parsed.data.sent,
    rejected: parsed.data.rejected.length,
  };
}
