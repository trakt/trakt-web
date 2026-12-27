<script lang="ts">
  import CrownIcon from "$lib/components/icons/CrownIcon.svelte";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useVipUpsell } from "$lib/features/upsell/useVipUpsell.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { markNudgeSeenRequest } from "$lib/requests/vip/markNudgeSeenRequest.ts";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import BannerCard from "../_internal/BannerCard.svelte";
  import BannerCta from "../_internal/BannerCta.svelte";
  import { toNudgeCopy } from "./_internal/toNudgeCopy.ts";
  import { useNudgeCard } from "./_internal/useNudgeCard.ts";
  import { useVipHref } from "$lib/features/upsell/useVipHref";

  const vipHref = useVipHref();

  const { card, hide } = useNudgeCard();
  const { trackClick, trackImpression } = useVipUpsell(() => "home-nudge");

  const format = (value: number) => toGroupedNumber(value, languageTag());

  const reportSeen = (element: HTMLElement) => {
    markNudgeSeenRequest().catch(() => undefined);

    return trackImpression(element);
  };
</script>

{#snippet detail(text: string)}
  <p class="small secondary nudge-detail">{text}</p>
{/snippet}

{#if $card}
  {@const copy = toNudgeCopy({ card: $card, format })}
  <BannerCard
    closeLabel={m.vip_nudge_close()}
    onClose={hide}
    onRender={reportSeen}
  >
    {#snippet icon()}
      <CrownIcon />
    {/snippet}

    <p class="bold nudge-title">{copy.title}</p>

    {#if $card.kind === "limit"}
      <div class="nudge-usage">
        <span class="nudge-meter">
          <span class="nudge-track" aria-hidden="true">
            <span class="nudge-fill" style:--nudge-fill={$card.meter.fill}>
              {#if $card.meter.base > 0}
                <span
                  class="nudge-segment"
                  class:is-soft={$card.meter.over > 0}
                  style:--segment-weight={$card.meter.base}
                ></span>
              {/if}
              {#if $card.meter.over > 0}
                <span
                  class="nudge-segment"
                  style:--segment-weight={$card.meter.over}
                ></span>
              {/if}
            </span>
          </span>
          <span class="small secondary nudge-count">
            <span class="bold nudge-count-used">{format($card.used)}</span>
            / {format($card.total)}
          </span>
        </span>
        {@render detail(copy.detail)}
      </div>
    {:else}
      <RenderFor audience="all" device={["tablet-sm", "tablet-lg", "desktop"]}>
        {@render detail(copy.detail)}
      </RenderFor>
      <RenderFor audience="all" device={["mobile"]}>
        {@render detail(copy.shortDetail)}
      </RenderFor>
    {/if}

    {#snippet cta()}
      <BannerCta
        href={vipHref("home-nudge")}
        label={m.vip_nudge_action()}
        onclick={trackClick}
      >
        {m.vip_nudge_action()}
      </BannerCta>
    {/snippet}
  </BannerCard>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .nudge-title {
    line-height: 1.3;
  }

  .nudge-detail {
    line-height: 1.35;
  }

  .nudge-usage {
    display: flex;
    align-items: center;
    gap: var(--ni-14);
    min-width: 0;

    @include for-mobile {
      flex-direction: column;
      align-items: flex-start;
      gap: var(--gap-xs);
    }
  }

  .nudge-meter {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: var(--ni-10);
  }

  .nudge-track {
    display: block;
    overflow: hidden;

    width: var(--ni-120);
    height: var(--ni-4);

    background: var(--color-border);
    border-radius: var(--ni-2);

    @include for-mobile {
      width: var(--ni-152);
    }
  }

  .nudge-fill {
    display: flex;
    gap: var(--ni-2);

    width: calc(var(--nudge-fill) * 100%);
    height: 100%;
  }

  .nudge-segment {
    display: block;
    flex: var(--segment-weight) 1 0;
    height: 100%;

    background: var(--color-usage-bar);
    border-radius: var(--ni-2);

    &.is-soft {
      background: color-mix(in srgb, var(--color-usage-bar) 55%, transparent);
    }
  }

  .nudge-count {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .nudge-count-used {
    color: var(--color-foreground);
  }

  @keyframes nudge-meter-fill {
    from {
      clip-path: inset(0 100% 0 0);
    }
  }

  @keyframes nudge-meter-fill-rtl {
    from {
      clip-path: inset(0 0 0 100%);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .nudge-fill {
      animation: nudge-meter-fill 700ms cubic-bezier(0.2, 0.7, 0.2, 1) 120ms
        both;

      &:dir(rtl) {
        animation-name: nudge-meter-fill-rtl;
      }
    }
  }
</style>
