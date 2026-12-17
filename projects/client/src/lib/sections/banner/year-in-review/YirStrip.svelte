<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import DismissButton from "../_internal/DismissButton.svelte";
  import { YIR_LINK_TARGET } from "./_internal/YIR_LINK_TARGET.ts";
  import YirPosterRibbons from "./_internal/YirPosterRibbons.svelte";

  const {
    year,
    isCompact,
    onDismiss,
  }: { year: number; isCompact: boolean; onDismiss: () => void } = $props();

  const { user } = useUser();
  const { track } = useTrack(AnalyticsEvent.Link);

  const { track: trackDismiss } = useTrack(AnalyticsEvent.BannerDismiss);
  const dismiss = () => {
    trackDismiss({ id: "yir-banner", value: String(year) });
    onDismiss();
  };

  const href = $derived(UrlBuilder.users($user.slug).yearToDate(year));
  const onclick = () =>
    track({ target: YIR_LINK_TARGET, source: "yir-banner" });
</script>

<div class="trakt-yir-strip" data-variant={isCompact ? "compact" : "full"}>
  <Link
    {href}
    {onclick}
    label={m.button_label_year_in_review({ year: `${year}` })}
    color="inherit"
    underline="none"
  >
    <span class="strip-copy">
      {#if isCompact}
        <span class="small bold">{year}</span>
        <span class="tag bold uppercase strip-kicker">
          {m.mir_banner_in_review()}
        </span>
      {:else}
        <span class="bold strip-title">
          {m.header_year_in_review_splash({ year: `${year}` })}
        </span>
        <span class="small strip-tagline">
          {m.text_year_in_review_splash_tagline()}
        </span>
      {/if}
    </span>
    <span class="strip-ribbons">
      <YirPosterRibbons size="compact" />
    </span>
  </Link>
  {#if !isCompact}
    <div class="strip-close">
      <DismissButton onDismiss={dismiss} />
    </div>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-yir-strip {
    position: relative;
    overflow: hidden;

    box-sizing: border-box;
    width: 100%;
    height: var(--ni-120);

    border-radius: var(--border-radius-xl);
    box-shadow: var(--shadow-navbar-entry);
    @include yir-surface;

    transition: scale var(--transition-increment) ease;

    &:has(:global(.trakt-link:active)) {
      scale: 0.98;
    }

    :global(.trakt-link) {
      display: flex;
      align-items: stretch;
      height: 100%;
      color: inherit;
    }

    &[data-variant="compact"] {
      height: var(--ni-56);

      .strip-copy {
        gap: var(--ni-2);
        line-height: 1;
      }

      .strip-ribbons {
        width: 40%;
      }
    }
  }

  .strip-copy {
    position: relative;
    z-index: var(--layer-raised);
    flex: 0 0 60%;
    min-width: 0;
    box-sizing: border-box;

    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--ni-4);

    padding-inline-start: var(--ni-20);
  }

  .strip-title {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .strip-tagline,
  .strip-kicker {
    color: color-mix(in srgb, var(--shade-10) 70%, transparent);
  }

  .strip-kicker {
    letter-spacing: 0.12em;
  }

  .strip-ribbons {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    width: 50%;
  }

  .strip-close {
    position: absolute;
    inset-block-start: var(--ni-4);
    inset-inline-end: var(--ni-4);
    z-index: var(--layer-raised);

    border-radius: var(--border-radius-pill);
    background: color-mix(in srgb, var(--shade-1000) 30%, transparent);
    backdrop-filter: blur(var(--ni-4));
  }
</style>
