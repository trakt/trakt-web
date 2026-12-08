<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { Snippet } from "svelte";
  import type { CtaItemIntl } from "../CtaItemIntl";
  import type { ListCta, MediaCta } from "../models/Cta";

  const {
    intl,
    cta,
    size,
    icon,
  }: {
    intl: CtaItemIntl;
    cta: MediaCta | ListCta;
    size: "small" | "tag";
    icon?: Snippet;
  } = $props();

  const { track } = useTrack(AnalyticsEvent.Cta);

  const href = $derived.by(() => {
    switch (cta.type) {
      case "personal-list":
        return undefined;
      case "smart-list":
        return UrlBuilder.lists.smart.create();
      default:
        return UrlBuilder.discover();
    }
  });

  const buttonProps = $derived({
    color: size === "small" ? ("purple" as const) : ("default" as const),
    label: intl.cta.label({ cta }),
    disabled: cta.type === "personal-list" ? cta.action.disabled : false,
    onclick: () => {
      track({ type: cta.type });
      if (cta.type === "personal-list") cta.action.onClick();
    },
  });
</script>

<trakt-cta-button>
  <Button {href} {size} {icon} variant="primary" style="outline" {...buttonProps}>
    {intl.cta.text({ cta })}
  </Button>
</trakt-cta-button>

<style>
  trakt-cta-button {
    :global(.trakt-button) {
      flex-direction: row-reverse;
    }

    /* Extra breathing room on the inline edges (2 increments up from small) */
    :global(.trakt-button[data-size="small"]) {
      padding-inline: var(--ni-20);
    }
  }
</style>
