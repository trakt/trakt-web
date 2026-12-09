<script lang="ts">
  import VipUpsellBadge from "$lib/components/badge/VipUpsellBadge.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { UpsellCtaProps } from "./UpsellCtaProps.ts";
  import { useVipUpsell } from "./useVipUpsell";

  const {
    source,
    children,
    title,
    variant = "default",
    surface = "card",
  }: UpsellCtaProps = $props();

  const { trackClick, trackImpression } = useVipUpsell(() => source);
</script>

<div
  class="trakt-vip-upsell-cta"
  data-variant={variant}
  data-surface={surface}
  use:trackImpression
>
  <Link
    href={UrlBuilder.vip(source)}
    label={m.link_label_get_vip()}
    color="inherit"
    onclick={trackClick}
  >
    <div>
      {#if variant === "default"}
        <p class="bold">{title ?? m.text_vip_upsell_dive_deeper()}</p>
      {/if}

      <p class="tag secondary capitalize">{@render children()}</p>
    </div>
    <VipUpsellBadge />
  </Link>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-vip-upsell-cta {
    &[data-variant="small"] {
      :global(.trakt-link) {
        gap: var(--gap-xs);

        padding: var(--ni-8) var(--ni-12);
        height: var(--ni-44);

        box-sizing: border-box;
      }
    }

    :global(.trakt-link) {
      padding: var(--ni-12);
      border: var(--ni-1) solid
        color-mix(in srgb, var(--color-border) 50%, transparent);
      border-radius: var(--border-radius-m);

      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-m);

      background-color: var(--color-card-background);

      text-decoration: none;

      transition: var(--transition-increment) ease-in-out;
      transition-property: border-color, transform;
    }

    @include for-mouse {
      &:hover,
      &:focus-visible {
        :global(.trakt-link) {
          border-color: color-mix(in srgb, var(--purple-500) 50%, transparent);

          --vip-thread-label-color: var(--color-vip-thread-label-hover);
          --vip-thread-ring-weight: var(--ni-2);
          --vip-thread-intensity: 1.4;
          --vip-thread-boost: running;
        }
      }
    }

    :global(.trakt-link:active) {
      transform: scale(0.98);
    }

    &[data-surface="none"] :global(.trakt-link) {
      padding: 0;
      border: none;
      background-color: transparent;
    }
  }
</style>
