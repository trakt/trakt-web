<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import CircularLogo from "$lib/components/icons/CircularLogo.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { onMount } from "svelte";
  import { fade } from "svelte/transition";
  import { time } from "$lib/utils/timing/time.ts";
  import DismissButton from "../_internal/DismissButton.svelte";
  import { YIR_LINK_TARGET } from "./_internal/YIR_LINK_TARGET.ts";
  import YirPosterRibbons from "./_internal/YirPosterRibbons.svelte";

  const { year, onDismiss }: { year: number; onDismiss: () => void } = $props();

  const { user } = useUser();
  const { track } = useTrack(AnalyticsEvent.Link);

  const { track: trackDismiss } = useTrack(AnalyticsEvent.BannerDismiss);
  const dismiss = () => {
    trackDismiss({ id: "yir-splash", value: String(year) });
    onDismiss();
  };

  const href = $derived(UrlBuilder.users($user.slug).yearToDate(year));
  const onContinue = () => {
    track({ target: YIR_LINK_TARGET, source: "yir-splash" });
    onDismiss();
  };
  const title = $derived(m.header_year_in_review_splash({ year: `${year}` }));

  let dialog: HTMLDialogElement | undefined = $state();

  onMount(() => {
    if (typeof dialog?.showModal === "function") dialog.showModal();
    else dialog?.setAttribute("open", "");
    dialog?.focus({ preventScroll: true });
  });
</script>

<dialog
  bind:this={dialog}
  class="trakt-yir-splash"
  tabindex="-1"
  aria-label={title}
  transition:fade={{ duration: time.seconds(0.35) }}
  oncancel={(event) => {
    event.preventDefault();
    dismiss();
  }}
>
  <div class="yir-splash-card">
    <header class="yir-splash-header">
      <CircularLogo />
      <div class="yir-splash-close">
        <DismissButton onDismiss={dismiss} />
      </div>
    </header>

    <div class="yir-splash-ribbons">
      <YirPosterRibbons size="hero" />
    </div>

    <div class="yir-splash-content">
      <div class="yir-splash-copy">
        <h2 class="yir-splash-title">{title}</h2>
        <p class="yir-splash-tagline small">
          {m.text_year_in_review_splash_tagline()}
        </p>
      </div>

      <Button
        {href}
        label={m.button_text_continue()}
        color="purple"
        onclick={onContinue}
      >
        {m.button_text_continue()}
      </Button>
    </div>
  </div>
</dialog>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-yir-splash {
    position: fixed;
    inset: 0;
    z-index: var(--layer-top);

    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    padding: var(--ni-12);
    box-sizing: border-box;

    display: flex;
    align-items: center;
    justify-content: center;

    border: none;
    outline: none;
    background: color-mix(in srgb, var(--shade-1000) 90%, transparent);

    padding-top: calc(env(safe-area-inset-top, 0) + var(--ni-12));
    padding-bottom: calc(env(safe-area-inset-bottom, 0) + var(--ni-12));

    &::backdrop {
      background: transparent;
    }
  }

  .yir-splash-card {
    display: flex;
    flex-direction: column;

    width: 100%;
    max-width: var(--ni-480);
    height: 100%;
    max-height: var(--ni-640);
    overflow: hidden;

    border-radius: var(--border-radius-xl);
    @include yir-surface;

    animation: splash-card-in calc(var(--transition-increment) * 2) ease-out
      both;

    @include for-mobile {
      max-height: none;
    }
  }

  .yir-splash-ribbons {
    flex: 1;
    min-height: 0;
  }

  .yir-splash-header {
    position: relative;

    display: flex;
    align-items: center;
    justify-content: center;

    padding: var(--ni-24) var(--ni-12) 0;

    .yir-splash-close {
      position: absolute;
      inset-inline-end: var(--ni-12);
    }
  }

  .yir-splash-content {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--ni-48);

    padding: var(--ni-16) var(--ni-24) var(--ni-32);
  }

  .yir-splash-copy {
    display: flex;
    flex-direction: column;
    gap: var(--ni-8);

    text-align: center;
  }

  .yir-splash-tagline {
    color: color-mix(in srgb, var(--shade-10) 70%, transparent);
  }

  @keyframes splash-card-in {
    from {
      transform: scale(0.95);
    }
  }
</style>
