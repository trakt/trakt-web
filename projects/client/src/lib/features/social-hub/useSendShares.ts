import { useActionToast } from '$lib/features/action-toast/useActionToast.ts';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { ShareSendOutcome } from '$lib/requests/models/ShareSendOutcome.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';
import { sendSharesRequest } from '$lib/requests/queries/shares/sendSharesRequest.ts';
import { toSendTracking } from './_internal/toSendTracking.ts';
import { toSendToast } from './_internal/toSendToast.ts';

type SendSharesParams = {
  url: string;
  source: string;
  friends: ReadonlyArray<UserProfile>;
};

export function useSendShares() {
  const { notify } = useActionToast();
  const { track } = useTrack(AnalyticsEvent.SocialSend);

  const send = useMutation(
    defineMutation({
      key: 'share:send',
      request: ({ url, friends }: SendSharesParams) =>
        sendSharesRequest({
          body: { url, userIds: friends.map(({ id }) => id) },
        }),
      invalidations: [InvalidateAction.Share.Send],
      onFailure: 'inline',
    }),
  );

  const sendShares = async (params: SendSharesParams) => {
    const outcome = await send
      .mutate(params)
      .catch((): ShareSendOutcome => ({ status: 'failed' }));

    notify(toSendToast({ outcome, friends: params.friends }));
    track(
      toSendTracking({
        source: params.source,
        path: params.url,
        outcome,
        totalItems: params.friends.length,
      }),
    );

    return outcome.status === 'sent';
  };

  return { sendShares, isSending: send.isPending };
}
