<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { useWebviewSession } from "$lib/features/webview/useWebviewSession";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { IS_DEV } from "$lib/utils/env";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { tick } from "svelte";
  import ReviewPageShell from "../../_internal/ReviewPageShell.svelte";
  import YirHeader from "../../_internal/YirHeader.svelte";
  import YirUpgradeSection from "../../_internal/YirUpgradeSection.svelte";
  import { parsePersonaPreview } from "./parsePersonaPreview";
  import YirPersonaTheme from "./persona/YirPersonaTheme.svelte";
  import { yirBeats } from "./persona/yirBeats";
  import YirReel from "./reel/YirReel.svelte";
  import { useReelSeen } from "./useReelSeen";
  import { useYirPersona } from "./useYirPersona";
  import Yir2026Hero from "./Yir2026Hero.svelte";
  import Yir2026Scenes from "./Yir2026Scenes.svelte";
  import Yir2026VisitorUpsell from "./Yir2026VisitorUpsell.svelte";
  import type { Yir2026VipProps } from "./Yir2026VipProps";
  import YirPersonaPreparing from "./YirPersonaPreparing.svelte";
  import YirPersonaToggles from "./YirPersonaToggles.svelte";
  import { setYirVoice } from "./voice/setYirVoice";

  const {
    detail,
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

  const { user } = useUser();

  const {
    persona,
    isYearOpen,
    isLoading: isPersonaLoading,
    preparing,
  } = useYirPersona(
    fromRune(() => ({
      slug,
      year,
      preview:
        $user?.isDirector || IS_DEV
          ? parsePersonaPreview(page.url.searchParams)
          : undefined,
    })),
  );

  const { isSeen, markSeen } = $derived(useReelSeen(year));

  let isYearSoFarShown = $state(false);

  const showYearSoFar = () => {
    isYearSoFarShown = true;
  };

  $effect(() => {
    if ($persona) onview();
  });

  const isReelRequested = $derived(page.url.searchParams.get("reel") === "1");
  const isReelOpen = $derived(isReelRequested || (isMe && !$isSeen));

  const webview = useWebviewSession();
  const navbarMode = $derived(
    webview.isStandalone || isReelOpen ? "hidden" : "minimal",
  );

  const setReel = (open: boolean) => {
    const url = new URL(page.url);
    if (open) url.searchParams.set("reel", "1");
    else url.searchParams.delete("reel");
    return goto(url, { replaceState: true, noScroll: true, keepFocus: true });
  };

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  let arrivals = $state(0);

  const closeReel = () => {
    if (isMe) markSeen();

    if ($isReducedMotion || !document.startViewTransition) {
      setReel(false);
      return;
    }

    const root = document.documentElement;
    root.dataset.yirTransition = "";
    root.style.setProperty("--yir-beat", `${yirBeats(1)}ms`);
    const transition = document.startViewTransition(async () => {
      arrivals += 1;
      await setReel(false);
      await tick();
    });
    transition.finished.finally(() => {
      delete root.dataset.yirTransition;
      root.style.removeProperty("--yir-beat");
    });
  };
</script>

<NavbarStateSetter mode={navbarMode} />

{#if $isYearOpen}
  {#if $persona}
    <YirPersonaTheme persona={$persona.persona} runnerUp={$persona.runnerUp}>
      <div class="yir-2026-page" class:is-covered={isReelOpen}>
        <ReviewPageShell id="year-in-review" headerForeground="theme">
          <YirHeader {slug} {year} {slurm} />
          {#key arrivals}
            <Yir2026Hero
              result={$persona}
              {detail}
              {name}
              {isMe}
              isMorphTarget={!isReelOpen}
              hasArrived={arrivals > 0}
              onreplay={() => setReel(true)}
            />
          {/key}
          <Yir2026Scenes
            {detail}
            result={$persona}
            {slug}
            {shareOwner}
            {year}
          />
          {#if !isMe}
            <RenderFor audience="free">
              <Yir2026VisitorUpsell persona={$persona.persona} />
            </RenderFor>
          {/if}
          <YirUpgradeSection {slug} source="yir" />
        </ReviewPageShell>
      </div>

      {#if isReelOpen}
        <YirReel result={$persona} {detail} {name} {year} onclose={closeReel}>
          {#snippet overlay()}
            {@render toggles(true)}
          {/snippet}
        </YirReel>
      {:else}
        {@render toggles(false)}
      {/if}
    </YirPersonaTheme>
  {:else if $preparing && !isYearSoFarShown}
    <YirPersonaTheme persona={null}>
      <ReviewPageShell id="year-in-review" headerForeground="theme">
        <YirHeader {slug} {year} {slurm} />
        <YirPersonaPreparing
          {year}
          {detail}
          isDelayed={$preparing === "delayed"}
          onyearsofar={showYearSoFar}
        />
      </ReviewPageShell>
    </YirPersonaTheme>
    {@render toggles(false)}
  {:else if !$isPersonaLoading}
    {@render fallback()}
    {@render toggles(false)}
  {/if}
{:else}
  {@render fallback()}
{/if}

{#snippet toggles(isRaised: boolean)}
  <YirPersonaToggles
    persona={$persona?.persona}
    runnerUp={$persona?.runnerUp}
    {isRaised}
  />
{/snippet}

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
