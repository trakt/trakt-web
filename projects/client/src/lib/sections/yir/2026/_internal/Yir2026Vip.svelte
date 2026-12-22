<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useWebviewSession } from "$lib/features/webview/useWebviewSession";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import ReviewPreparing from "$lib/sections/review/ReviewPreparing.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { runViewTransition } from "$lib/utils/transitions/runViewTransition.ts";
  import { tick } from "svelte";
  import ReviewPageShell from "../../_internal/ReviewPageShell.svelte";
  import YirHeader from "../../_internal/YirHeader.svelte";
  import YirUpgradeSection from "../../_internal/YirUpgradeSection.svelte";
  import YirPersonaTheme from "./persona/YirPersonaTheme.svelte";
  import { yirBeats } from "./persona/yirBeats";
  import YirReel from "./reel/YirReel.svelte";
  import { useReelSeen } from "./useReelSeen";
  import { useYirPersona } from "./useYirPersona";
  import Yir2026Hero from "./Yir2026Hero.svelte";
  import Yir2026Scenes from "./Yir2026Scenes.svelte";
  import Yir2026VisitorUpsell from "./Yir2026VisitorUpsell.svelte";
  import type { Yir2026VipProps } from "./Yir2026VipProps";
  import YirNoPlays from "./YirNoPlays.svelte";
  import YirPersonaPreparing from "./YirPersonaPreparing.svelte";
  import { toYirShareSheet } from "./share/toYirShareSheet";
  import { warmShareImageFiles } from "./share/warmShareImageFiles";
  import YirShareDrawer from "./share/YirShareDrawer.svelte";
  import { setYirVoice } from "./voice/setYirVoice";

  const {
    detail,
    isDetailLoading,
    reviewPreparing,
    slug,
    year,
    name,
    isMe,
    shareOwner,
    fallback,
    onview,
    slurm,
  }: Yir2026VipProps = $props();

  setYirVoice({
    get isMe() {
      return isMe;
    },
    get name() {
      return name;
    },
  });

  const {
    persona,
    isYearOpen,
    hasNoPlays,
    isLoading: isPersonaLoading,
    preparing,
  } = useYirPersona(fromRune(() => ({ slug, year })));

  const { isSeen, markSeen } = $derived(useReelSeen(year));

  const isWaitingForReview = $derived(isMe && reviewPreparing != null);
  const isFirstReelPending = $derived(
    isMe && $isSeen === false && isDetailLoading && !reviewPreparing && !detail,
  );

  let isYearSoFarShown = $state(false);

  const isDelayed = $derived(
    $preparing === "delayed" || (isMe && reviewPreparing === "delayed"),
  );

  const showYearSoFar = () => {
    isYearSoFarShown = true;
  };

  $effect(() => {
    if ($persona && !isWaitingForReview && !isYearSoFarShown) onview();
  });

  let isShareOpen = $state(false);

  const shareSheet = $derived.by(() => {
    const ownerSlug = shareOwner?.slug ?? slug;
    if (ownerSlug === "me") return undefined;

    return toYirShareSheet({
      slug: ownerSlug,
      name,
      year,
      origin: page.url.origin,
      hasImages: shareOwner != null,
      isPrivate: shareOwner?.isPrivate ?? false,
      slurm: shareOwner?.isPrivate ? shareOwner.slurm : undefined,
    });
  });

  const isSaveData = () =>
    (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData === true;

  const lowPriorityFetch: typeof globalThis.fetch = (input, init) =>
    fetch(input, { ...init, priority: "low" });

  $effect(() => {
    if (isSaveData()) return;
    return warmShareImageFiles({
      sources: shareSheet?.images ?? [],
      fetch: lowPriorityFetch,
    });
  });

  const isReelRequested = $derived(page.url.searchParams.get("reel") === "1");
  const isReelOpen = $derived(isReelRequested || (isMe && $isSeen === false));

  const webview = useWebviewSession();
  const navbarMode = $derived(webview.isStandalone ? "hidden" : "minimal");

  const setReel = (open: boolean) => {
    const url = new URL(page.url);
    if (open) url.searchParams.set("reel", "1");
    else url.searchParams.delete("reel");
    return goto(url, { replaceState: true, noScroll: true, keepFocus: true });
  };

  const { track: trackReel } = useTrack(AnalyticsEvent.YearReviewReel);
  const reelOwner = $derived(isMe ? "me" : "other");

  let isReplayRequested = false;

  const toReelTrigger = () => {
    if (isReplayRequested) return "replay";
    if (isReelRequested) return "link";
    return "auto";
  };

  const trackReelOpen = () => {
    trackReel({ trigger: toReelTrigger(), owner: reelOwner });
    isReplayRequested = false;
  };

  const replayReel = () => {
    isReplayRequested = true;
    setReel(true);
  };

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  let arrivals = $state(0);
  let isMorphing = $state(false);

  const leaveReel = () => {
    if (isMe) markSeen();
    scrollTo({ top: 0, behavior: "instant" });
    return setReel(false);
  };

  const closeReel = () => {
    if ($isReducedMotion || !document.startViewTransition) {
      leaveReel();
      return;
    }

    const root = document.documentElement;
    isMorphing = true;
    root.dataset.yirTransition = "";
    root.style.setProperty("--yir-beat", `${yirBeats(1)}ms`);
    runViewTransition({
      update: async () => {
        arrivals += 1;
        await leaveReel();
        await tick();
      },
      onFinish: () => {
        isMorphing = false;
        delete root.dataset.yirTransition;
        root.style.removeProperty("--yir-beat");
      },
    });
  };
</script>

<NavbarStateSetter mode={navbarMode} />

{#if $isYearOpen}
  {#if $persona && !isWaitingForReview && !isFirstReelPending && !isYearSoFarShown}
    <YirPersonaTheme persona={$persona.persona} runnerUp={$persona.runnerUp}>
      <div class="yir-2026-page" class:is-covered={isReelOpen}>
        <ReviewPageShell id="year-in-review" headerForeground="theme">
          <YirHeader
            {slug}
            {year}
            {slurm}
            onShare={shareSheet ? () => (isShareOpen = true) : undefined}
          />
          {#key arrivals}
            <Yir2026Hero
              result={$persona}
              {detail}
              {name}
              {isMe}
              isMorphTarget={!isReelOpen}
              hasArrived={arrivals > 0}
              {isMorphing}
              isTotalsPending={isDetailLoading && !detail}
              onreplay={replayReel}
            />
          {/key}
          <Yir2026Scenes
            {detail}
            result={$persona}
            {slug}
            {shareOwner}
            {year}
          />
          {#if reviewPreparing}
            <ReviewPreparing state={reviewPreparing} />
          {/if}
          {#if !isMe}
            <RenderFor audience="free">
              <Yir2026VisitorUpsell persona={$persona.persona} />
            </RenderFor>
          {/if}
          <YirUpgradeSection {slug} source="yir" />
        </ReviewPageShell>
      </div>

      {#if shareSheet && isShareOpen}
        <YirShareDrawer
          sheet={shareSheet}
          onClose={() => (isShareOpen = false)}
        />
      {/if}

      {#if isReelOpen}
        <YirReel
          result={$persona}
          {detail}
          {name}
          {year}
          onopen={trackReelOpen}
          onclose={closeReel}
        />
      {/if}
    </YirPersonaTheme>
  {:else if ($preparing || ($persona && isWaitingForReview)) && !isYearSoFarShown}
    <YirPersonaTheme persona={null}>
      <ReviewPageShell id="year-in-review" headerForeground="theme">
        <YirHeader {slug} {year} {slurm} isShareable={false} />
        <YirPersonaPreparing
          {year}
          {detail}
          {isDelayed}
          onyearsofar={showYearSoFar}
        />
      </ReviewPageShell>
    </YirPersonaTheme>
  {:else if $hasNoPlays}
    <YirPersonaTheme persona={null}>
      <ReviewPageShell id="year-in-review" headerForeground="theme">
        <YirHeader {slug} {year} {slurm} />
        <YirNoPlays {year} />
      </ReviewPageShell>
    </YirPersonaTheme>
  {:else if !$isPersonaLoading && !isFirstReelPending}
    {@render fallback()}
  {/if}
{:else}
  {@render fallback()}
{/if}

<style>
  .yir-2026-page.is-covered {
    content-visibility: hidden;
  }

  :global(:root[data-yir-transition]::view-transition-old(root)) {
    animation: yir-reel-out calc(var(--yir-beat) * 6.5)
      cubic-bezier(0.4, 0, 0.2, 1) both;
  }

  :global(:root[data-yir-transition]::view-transition-new(root)) {
    animation: yir-page-in calc(var(--yir-beat) * 8)
      cubic-bezier(0.2, 0.8, 0.2, 1) calc(var(--yir-beat) * 1.2) both;
  }

  :global(:root[data-yir-transition]::view-transition-group(yir-persona-card)) {
    animation-duration: calc(var(--yir-beat) * 9);
    animation-timing-function: cubic-bezier(0.65, 0, 0.2, 1);
    z-index: 1;
  }

  :global(:root[data-yir-transition]::view-transition-old(yir-persona-card)) {
    display: none;
  }

  :global(:root[data-yir-transition]::view-transition-new(yir-persona-card)) {
    animation: none;
    height: 100%;
  }

  :global(:root[data-yir-transition] .trakt-mobile-navbar) {
    view-transition-name: yir-mobile-navbar;
  }

  :global(
    :root[data-yir-transition]::view-transition-group(yir-mobile-navbar)
  ) {
    z-index: 2;
  }

  :global(:root[data-yir-transition]::view-transition-old(yir-mobile-navbar)) {
    display: none;
  }

  :global(:root[data-yir-transition]::view-transition-new(yir-mobile-navbar)) {
    animation: yir-navbar-in calc(var(--yir-beat) * 8)
      cubic-bezier(0.2, 0.8, 0.2, 1) calc(var(--yir-beat) * 1.2) both;
  }

  @keyframes -global-yir-navbar-in {
    from {
      opacity: 0;
    }
  }

  @keyframes -global-yir-reel-out {
    to {
      opacity: 0;
      transform: scale(1.08);
      filter: blur(12px);
    }
  }

  @keyframes -global-yir-page-in {
    from {
      opacity: 0;
      transform: translateY(4vh) scale(0.97);
    }
  }
</style>
