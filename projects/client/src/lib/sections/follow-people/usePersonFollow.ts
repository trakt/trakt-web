import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useActionToast } from '$lib/features/action-toast/useActionToast.ts';
import * as m from '$lib/features/i18n/messages.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
import { followPersonRequest } from '$lib/requests/queries/people/followPersonRequest.ts';
import { unfollowPersonRequest } from '$lib/requests/queries/people/unfollowPersonRequest.ts';
import { recommendedOrderEdition } from '$lib/sections/lists/stores/recommendedOrderEdition.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { goto } from '$app/navigation';
import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  map,
} from 'rxjs';
import { useFollowedPersonIds } from './_internal/useFollowedPersonIds.ts';

type FollowablePerson = Pick<PersonSummary, 'id' | 'slug' | 'name'>;

type UsePersonFollowProps = {
  person: FollowablePerson;
  source: string;
};

export function usePersonFollow({ person, source }: UsePersonFollowProps) {
  const { track } = useTrack(AnalyticsEvent.FollowPerson);
  const { notify } = useActionToast();
  const followedIds = useFollowedPersonIds();

  const change = useMutation(
    defineMutation({
      key: 'person:follow',
      request: async (shouldFollow: boolean) => {
        if (shouldFollow)
          return await followPersonRequest({ slug: person.slug });
        return (await unfollowPersonRequest({ slug: person.slug }))
          ? 'unfollowed'
          : 'failed';
      },
      invalidations: [InvalidateAction.User.FollowPerson],
    }),
  );

  const intent = new BehaviorSubject<boolean | null>(null);
  let isSending = false;

  const isFollowed = combineLatest([followedIds, intent]).pipe(
    map(([$followedIds, $intent]) => $intent ?? $followedIds.has(person.id)),
    distinctUntilChanged(),
  );

  const notifyFailure = () =>
    notify({
      message: m.error_text_follow_person_failed({ name: person.name }),
      variant: 'error',
    });

  const notifyLimit = () =>
    notify({
      message: m.error_text_follow_person_limit({ name: person.name }),
      variant: 'error',
      action: {
        text: m.button_text_follow_person_limit(),
        label: m.button_text_follow_person_limit(),
        onAction: () => goto(UrlBuilder.lists.castAndCrew()),
      },
    });

  const sendLatestIntent = async (sent: boolean | null = null) => {
    const wanted = intent.getValue();
    if (wanted === null || wanted === sent) return;

    const outcome = await change.mutate(wanted);
    if (outcome === 'limit') return notifyLimit();
    if (outcome === 'failed') return notifyFailure();
    recommendedOrderEdition.renew();

    await sendLatestIntent(wanted);
  };

  const setFollowed = async (shouldFollow: boolean) => {
    track({ action: shouldFollow ? 'follow' : 'unfollow', source });
    intent.next(shouldFollow);
    if (isSending) return;

    isSending = true;
    try {
      await sendLatestIntent();
    } catch {
      notifyFailure();
    } finally {
      isSending = false;
      intent.next(null);
    }
  };

  return { isFollowed, setFollowed };
}
