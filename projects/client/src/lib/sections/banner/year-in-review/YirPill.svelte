<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import YirPosterRibbons from "./_internal/YirPosterRibbons.svelte";

  const { year, onDismiss }: { year: number; onDismiss: () => void } = $props();

  const { user } = useUser();
  const { track } = useTrack(AnalyticsEvent.Link);

  const href = $derived(UrlBuilder.users($user.slug).yearToDate(year));
  const trackOpen = (source: string) => () => track({ target: href, source });
</script>

{#snippet tooltip()}
  <div class="pill-tooltip">
    <p class="small">{m.text_year_in_review_splash_tagline()}</p>
    <div class="pill-tooltip-actions">
      <Button
        size="small"
        style="ghost"
        color="default"
        label={m.button_text_hide()}
        onclick={onDismiss}
      >
        {m.button_text_hide()}
      </Button>
      <Button
        {href}
        size="small"
        style="flat"
        variant="primary"
        color="purple"
        label={m.mir_entry_open()}
        onclick={trackOpen("yir-navbar-tooltip")}
      >
        {m.mir_entry_open()}
        {#snippet icon()}
          <CaretRightIcon />
        {/snippet}
      </Button>
    </div>
  </div>
{/snippet}

<div class="trakt-yir-pill">
  <Tooltip content={tooltip} side="bottom" sideOffset={10} width="content">
    <Link
      {href}
      onclick={trackOpen("yir-navbar-entry")}
      label={m.button_label_year_in_review({ year: `${year}` })}
      navigationType={DpadNavigationType.Item}
      color="inherit"
    >
      <div class="pill-surface">
        <span class="pill-copy">
          <span class="small bold pill-year">{year}</span>
          <span class="tag bold uppercase pill-kicker">
            {m.mir_banner_in_review()}
          </span>
        </span>
        <span class="pill-ribbons">
          <YirPosterRibbons size="compact" />
        </span>
      </div>
    </Link>
  </Tooltip>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-yir-pill {
    display: flex;

    :global(.trakt-link) {
      display: flex;
      text-decoration: none;
    }
  }

  .pill-surface {
    @include navbar-entry-surface;
    @include yir-surface;

    overflow: hidden;
    padding-inline-start: var(--ni-12);
  }

  .pill-copy {
    position: relative;
    z-index: var(--layer-raised);

    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ni-2);
    line-height: 1;
  }

  .pill-year {
    white-space: nowrap;
  }

  .pill-kicker {
    color: color-mix(in srgb, var(--shade-10) 70%, transparent);
    letter-spacing: 0.12em;
    white-space: nowrap;
  }

  .pill-ribbons {
    align-self: stretch;
    width: var(--ni-72);
  }

  .pill-tooltip {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
    width: max-content;
    min-width: var(--ni-240);

    p {
      width: 0;
      min-width: 100%;
      line-height: 1.45;
      text-wrap: pretty;
    }
  }

  .pill-tooltip-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--gap-s);
  }
</style>
