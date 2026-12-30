<script lang="ts">
  import { page } from "$app/state";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useNavbarState } from "$lib/sections/navbar/useNavbarState.ts";
  import QuietToasts from "$lib/sections/toast/QuietToasts.svelte";
  import { portalToBody } from "$lib/utils/actions/portalToBody.ts";
  import { prefersReducedMotion } from "$lib/utils/devices/prefersReducedMotion.ts";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import { onMount } from "svelte";
  import { continueWatchingTitles } from "./continueWatchingTitles.ts";
  import { delightAnnouncements } from "./delightAnnouncements.ts";
  import { delightBars } from "./delightBars.ts";
  import { delightMoments } from "./delightMoments.ts";
  import { delightStage } from "./delightStage.ts";
  import { findListsAnchor } from "./findListsAnchor.ts";
  import { listsArrivals } from "./listsArrivals.ts";
  import type { DelightBar } from "./models/DelightBar.ts";
  import type { DelightMoment } from "./models/DelightMoment.ts";
  import { isSteppingSeason } from "./isSteppingSeason.ts";
  import { seasonPrompt } from "./seasonPrompt.ts";
  import { tonightDeal } from "./tonightDeal.ts";
  import ListsFlight from "./_internal/ListsFlight.svelte";
  import type { ListsFlightProps } from "./_internal/ListsFlightProps.ts";
  import MilestoneBar from "./_internal/MilestoneBar.svelte";
  import ThenAndNowBar from "./_internal/ThenAndNowBar.svelte";
  import { toContinueKey } from "./_internal/toContinueKey.ts";
  import { useDelightStage } from "./_internal/useDelightStage.ts";
  import { whenUncovered } from "./_internal/whenUncovered.ts";
  import SeasonRateCard from "./SeasonRateCard.svelte";

  const FLIGHT_DELAY = 280;
  const SPEECH_DELAY = 700;
  const REWIND_DURATION = 640;

  const { mount } = useDelightStage();
  const { state: navbarState, globalSet } = useNavbarState();
  const { track } = useTrack(AnalyticsEvent.DelightPlay);

  let announcement = $state("");
  let flight = $state<(ListsFlightProps & { id: number }) | null>(null);

  const touch: { rect: DOMRect | null } = { rect: null };
  const timers: ReturnType<typeof setTimeout>[] = [];

  const rememberTouch = ({ target }: MouseEvent) => {
    if (!(target instanceof Element)) return;

    const control = target.closest("button, a, [role='menuitem']") ?? target;
    touch.rect = control.getBoundingClientRect();
  };

  const lines: string[] = [];
  const speech: { timer?: ReturnType<typeof setTimeout> } = {};

  const say = (line: string) => {
    lines.push(line);
    clearTimeout(speech.timer);
    announcement = "";
    speech.timer = setTimeout(
      () => (announcement = lines.splice(0).join(". ")),
      SPEECH_DELAY,
    );
  };

  const toCenter = ({ left, top, width, height }: DOMRect) => ({
    x: left + width / 2,
    y: top + height / 2,
  });

  const later = (callback: () => void, duration: number) => {
    timers.push(setTimeout(callback, duration));
  };

  const cancelWaiting: (() => void)[] = [];

  const queueBar = (bar: DelightBar) =>
    cancelWaiting.push(
      whenUncovered(() => delightBars.next([...delightBars.value, bar])),
    );

  const flyToLists = (src: string | Nil) => {
    const lists = findListsAnchor();

    if (!src || !lists || !touch.rect || prefersReducedMotion()) {
      listsArrivals.next();
      return;
    }

    flight = {
      id: Date.now(),
      src,
      from: toCenter(touch.rect),
      to: toCenter(lists),
      onland: () => {
        flight = null;
        listsArrivals.next();
      },
    };
  };

  const onMoment = (moment: DelightMoment) => {
    switch (moment.type) {
      case "checked":
        track({ moment: "episode" });
        say(m.text_delight_announce_watched());
        return;
      case "watchlisted":
        track({ moment: "watchlist" });
        say(m.text_delight_announce_watchlisted());
        later(() => flyToLists(moment.media?.poster.url.thumb), FLIGHT_DELAY);
        return;
      case "rewatch": {
        track({ moment: "rewatch" });
        lines.length = 0;
        say(
          m.text_delight_announce_rewatch({
            count: moment.plays,
          }),
        );
        later(
          () => queueBar(moment),
          prefersReducedMotion() ? 0 : REWIND_DURATION,
        );
        return;
      }
      case "milestone": {
        track({ moment: "milestone" });
        const count = toGroupedNumber(moment.milestone.count, languageTag());
        say(
          moment.milestone.type === "movie"
            ? m.text_delight_announce_movies({ count })
            : m.text_delight_announce_episodes({ count }),
        );
        queueBar(moment);
        return;
      }
      case "season":
        track({ moment: "season" });
        say(
          m.text_delight_announce_season({
            number: moment.season.number,
          }),
        );
        seasonPrompt.next(moment);
        return;
      case "saved":
        tonightDeal.next(
          !moment.isOutranked &&
            continueWatchingTitles.delete(toContinueKey(moment.watch))
            ? Date.now()
            : null,
        );
        return;
    }
  };

  onMount(() => {
    const unmount = mount((stage) => delightStage.next(stage));
    globalThis.addEventListener("click", rememberTouch, { capture: true });
    const subscription = delightMoments.subscribe(onMoment);
    subscription.add(delightAnnouncements.subscribe(say));

    return () => {
      unmount();
      globalThis.removeEventListener("click", rememberTouch, {
        capture: true,
      });
      subscription.unsubscribe();
      clearTimeout(speech.timer);
      timers.forEach((timer) => clearTimeout(timer));
      cancelWaiting.forEach((cancel) => cancel());
      delightBars.next([]);
      seasonPrompt.next(null);
      tonightDeal.next(null);
    };
  });

  const isOnShow = (slug: string) =>
    page.route.id === "/shows/[slug]" && page.params.slug === slug;

  const bar = $derived($delightBars.at(0));
  const seasonBar = $derived(
    $seasonPrompt?.canRate &&
      !$isSteppingSeason &&
      (isOnShow($seasonPrompt.show.slug) || !$navbarState.contextualActions)
      ? $seasonPrompt
      : null,
  );

  const closeBar = () => delightBars.next(delightBars.value.slice(1));

  $effect(() => {
    globalSet({ delightActions: bar || seasonBar ? delightActions : null });

    return () => globalSet({ delightActions: null });
  });
</script>

{#snippet delightActions()}
  {#if bar}
    <QuietToasts />
    {#key bar}
      {#if bar.type === "rewatch"}
        <ThenAndNowBar rewatch={bar} onclose={closeBar} />
      {:else}
        <MilestoneBar
          milestone={bar.milestone}
          watch={bar.watch}
          onclose={closeBar}
        />
      {/if}
    {/key}
  {:else if seasonBar}
    <SeasonRateCard
      prompt={seasonBar}
      onclose={() => seasonPrompt.next(null)}
    />
  {/if}
{/snippet}

<div class="trakt-delight-layer" aria-hidden="true" use:portalToBody>
  {#if flight}
    {#key flight.id}
      <ListsFlight {...flight} />
    {/key}
  {/if}
</div>

<p class="trakt-delight-announcement" role="status" aria-live="polite">
  {announcement}
</p>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-delight-announcement {
    @include visually-hidden;
  }

  .trakt-delight-layer {
    position: fixed;
    inset: 0;
    z-index: var(--layer-top);
    overflow: hidden;
    pointer-events: none;
  }
</style>
