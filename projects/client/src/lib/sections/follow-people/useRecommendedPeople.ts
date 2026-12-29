import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useActionToast } from '$lib/features/action-toast/useActionToast.ts';
import * as m from '$lib/features/i18n/messages.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
import type { RecommendedPeople } from '$lib/requests/models/RecommendedPeople.ts';
import { hideRecommendedPersonRequest } from '$lib/requests/queries/recommendations/hideRecommendedPersonRequest.ts';
import { recommendedPeopleQuery } from '$lib/requests/queries/recommendations/recommendedPeopleQuery.ts';
import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  map,
  scan,
  shareReplay,
  take,
} from 'rxjs';

const NOBODY: RecommendedPeople = { source: 'taste', people: [] };

export function useRecommendedPeople({ source }: { source: string }) {
  const { track } = useTrack(AnalyticsEvent.HidePerson);
  const { notify } = useActionToast();
  const query = useQuery(recommendedPeopleQuery());

  const isTouched = new BehaviorSubject(false);
  const hiddenIds = new BehaviorSubject<ReadonlySet<number>>(new Set());
  const sendingIds = new Set<number>();

  // The server drops a person right after a follow or a hide. The row keeps
  // them until the next visit, so the card can show its new state and an undo.
  const recommended = combineLatest([
    query.pipe(
      map(($query) => $query.data),
      distinctUntilChanged(),
    ),
    isTouched,
  ]).pipe(
    scan(
      (shown, [latest, $isTouched]) =>
        $isTouched && shown.people.length > 0 ? shown : (latest ?? shown),
      NOBODY,
    ),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  const change = useMutation(
    defineMutation({
      key: 'person:hide',
      request: hideRecommendedPersonRequest,
      invalidations: [InvalidateAction.User.HidePerson],
      onFailure: 'inline',
    }),
  );

  const showAsHidden = (id: number, isHidden: boolean) => {
    const others = [...hiddenIds.getValue()].filter((other) => other !== id);
    hiddenIds.next(new Set(isHidden ? [...others, id] : others));
  };

  const isShownAsHidden = (id: number) => hiddenIds.getValue().has(id);

  const sendLatestChoice = async (
    person: PersonSummary,
    sent: boolean | null = null,
  ) => {
    const { id, slug, name } = person;
    const isHidden = isShownAsHidden(id);
    if (isHidden === sent) return;

    const isSaved = await change.mutate({ slug, isHidden }).catch(() => false);
    if (isSaved) return await sendLatestChoice(person, isHidden);

    const isAlreadyReverted = isShownAsHidden(id) !== isHidden;
    if (isAlreadyReverted) return;

    showAsHidden(id, !isHidden);
    notify({
      message: isHidden
        ? m.error_text_hide_person_failed({ name })
        : m.error_text_follow_person_failed({ name }),
      variant: 'error',
    });
  };

  const setHidden = async (person: PersonSummary, isHidden: boolean) => {
    track({ action: isHidden ? 'hide' : 'undo', source });
    isTouched.next(true);
    showAsHidden(person.id, isHidden);
    if (sendingIds.has(person.id)) return;

    sendingIds.add(person.id);
    await sendLatestChoice(person);
    sendingIds.delete(person.id);
  };

  return {
    recommended,
    hiddenIds,
    isLoading: query.pipe(map(($query) => $query.isPending)),
    isFailed: query.pipe(map(($query) => $query.isError && !$query.data)),
    keepShown: () => isTouched.next(true),
    setHidden,
    retry: () => query.pipe(take(1)).subscribe(($query) => $query.refetch()),
  };
}
