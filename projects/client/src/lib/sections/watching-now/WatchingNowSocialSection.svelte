<script lang="ts">
  import LiveDot from "$lib/components/live-dot/LiveDot.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaSocialQueryTarget } from "$lib/requests/queries/media/mediaSocialQuery.ts";
  import PersonList from "$lib/sections/components/person-row/PersonList.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import WatchingNowPersonRow from "./_internal/WatchingNowPersonRow.svelte";
  import { useFollowedWatching } from "./useFollowedWatching.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import { cubicOut } from "svelte/easing";
  import { fly, slide } from "svelte/transition";

  const { target }: { target: MediaSocialQueryTarget } = $props();

  const { entries } = useFollowedWatching(fromRune(() => target));
  const watching = $derived($entries ?? []);
  const { track } = useTrack(AnalyticsEvent.WatchingNowOpen);

  /*
    The section arrives after the drawer has drawn, so it opens rather than
    bursting in: the space eases open and the rows lift into it a beat later,
    and it folds away the same way when the last viewer leaves.
  */
  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);
  const open = $derived({
    duration: $isReducedMotion ? 0 : 360,
    easing: cubicOut,
  });
  const lift = $derived({
    y: 8,
    duration: $isReducedMotion ? 0 : 320,
    delay: $isReducedMotion ? 0 : 120,
    easing: cubicOut,
  });
</script>

{#if watching.length > 0}
  <section
    class="trakt-watching-now-social-section"
    transition:slide|global={open}
  >
    <div class="section-body" in:fly|global={lift}>
    <header class="section-head">
      <h3 class="label secondary section-title">
        <LiveDot />
        <span>{m.header_watching_now()}</span>
        <span class="section-count">· {watching.length}</span>
      </h3>
    </header>

    <PersonList>
      {#each watching as entry (entry.key)}
        <WatchingNowPersonRow
          {entry}
          onclick={() => track({ source: "summary" })}
        />
      {/each}
    </PersonList>
    </div>
  </section>
{/if}

<style lang="scss">
  .trakt-watching-now-social-section {
    display: flex;
    flex-direction: column;

    &:not(:last-child) {
      padding-block-end: var(--ni-20);
      border-block-end: var(--ni-1) solid
        color-mix(in srgb, var(--color-foreground) 8%, transparent);
    }
  }

  .section-body {
    display: flex;
    flex-direction: column;
    gap: var(--ni-4);
  }

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-s);

    padding-inline: var(--ni-12);
  }

  .section-title {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-8);
    margin: 0;
  }

  .section-title span {
    font: inherit;
    letter-spacing: inherit;
    color: inherit;
  }

  .section-count {
    opacity: 0.6;
  }
</style>
