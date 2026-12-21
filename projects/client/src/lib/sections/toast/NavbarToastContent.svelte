<script lang="ts">
  import { page } from "$app/state";
  import Snackbar from "$lib/components/snackbar/Snackbar.svelte";
  import { useActionToast } from "$lib/features/action-toast/useActionToast.ts";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useNavbarState } from "$lib/sections/navbar/useNavbarState";
  import { useLastWatched } from "$lib/features/toast/useLastWatched";
  import { useNowPlaying } from "$lib/features/toast/useNowPlaying";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { isWatchedSince } from "$lib/sections/toast/_internal/isWatchedSince";
  import NowPlayingContent from "$lib/sections/toast/_internal/NowPlayingContent.svelte";
  import RateNowContent from "$lib/sections/toast/_internal/RateNowContent.svelte";
  import { isToastQuiet } from "$lib/sections/toast/_internal/isToastQuiet";
  import { useCurrentUserLastWatched } from "$lib/sections/toast/_internal/useCurrentUserLastWatched";
  import { useCurrentUserNowWatching } from "$lib/sections/toast/_internal/useCurrentUserNowWatching";
  import { useCheckInEnd } from "$lib/sections/toast/_internal/useCheckInEnd";
  import { useOnboardingTrackerVisible } from "$lib/features/onboarding/useOnboardingTrackerVisible";
  import type { LastWatchedItem } from "$lib/features/toast/models/LastWatchedItem";
  import { BehaviorSubject, combineLatest, filter, map } from "rxjs";
  import { onMount } from "svelte";

  const { nowWatching } = useCurrentUserNowWatching();
  const { lastWatchedItem } = useCurrentUserLastWatched();
  const { refreshHistoryOnEnd } = useCheckInEnd();

  const { nowPlaying } = useNowPlaying();
  const { lastWatched } = useLastWatched();
  const isTrackerVisible = useOnboardingTrackerVisible();

  const { state: navbarState } = useNavbarState();
  const { current: actionToast } = useActionToast();
  const { track } = useTrack(AnalyticsEvent.SharePrompt);

  const isOnSearch = $derived(page.route.id === "/search");
  const searchOpenedAt = $derived(isOnSearch ? new Date() : null);
  const isBarTakenBySearch = $derived(
    searchOpenedAt != null && $navbarState.contextualActions != null,
  );

  const pinned = new BehaviorSubject<LastWatchedItem | null>(null);

  const shownLastWatched = lastWatched.pipe(
    filter((item): item is LastWatchedItem => item != null),
  );

  onMount(() => {
    const unsubscribeNowWatching = nowWatching.subscribe((val) =>
      nowPlaying.next(val),
    );

    const unsubscribeLastWatched = combineLatest([
      lastWatchedItem,
      pinned,
      isTrackerVisible,
    ])
      .pipe(
        map(([candidate, held, trackerVisible]) =>
          trackerVisible ? null : (held ?? candidate),
        ),
      )
      .subscribe((val) => lastWatched.next(val));

    const unsubscribeCheckInEnd = refreshHistoryOnEnd(nowPlaying);

    return () => {
      unsubscribeNowWatching.unsubscribe();
      unsubscribeLastWatched.unsubscribe();
      unsubscribeCheckInEnd.unsubscribe();
    };
  });

  const isSearchPromptOpen = $derived(
    !$isToastQuiet &&
      isBarTakenBySearch &&
      !$nowPlaying &&
      !$actionToast?.watchlisted &&
      $lastWatched != null &&
      isWatchedSince($lastWatched.watchedAt, searchOpenedAt),
  );

  let lastTrackedKey: string | null = null;
  const trackPrompt = ({ type, media }: LastWatchedItem) => {
    if (media.key === lastTrackedKey) return;

    lastTrackedKey = media.key;
    track({ source: "watched-prompt", type });
  };
</script>

{#snippet toastActions()}
  {#if $nowPlaying}
    <NowPlayingContent nowPlaying={$nowPlaying} />
  {:else if $lastWatched}
    {#key $lastWatched.media.key}
      <RateNowContent
        lastWatched={$shownLastWatched}
        onShow={trackPrompt}
        onHold={(item) => pinned.next(item)}
        onRelease={() => pinned.next(null)}
      />
    {/key}
  {/if}
{/snippet}

<NavbarStateSetter
  toastActions={!$isToastQuiet && ($nowPlaying || $lastWatched)
    ? toastActions
    : null}
/>

{#if isSearchPromptOpen}
  <Snackbar
    open
    onDismiss={() => pinned.next(null)}
    dismissible={false}
    --width-snackbar="var(--ni-380)"
    --layer-top="var(--layer-dialog)"
  >
    {@render toastActions()}
  </Snackbar>
{/if}
