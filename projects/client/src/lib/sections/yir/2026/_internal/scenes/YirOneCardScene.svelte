<script lang="ts">
  import { browser } from "$app/environment";
  import { page } from "$app/state";
  import Button from "$lib/components/buttons/Button.svelte";
  import { useShare } from "$lib/components/buttons/share/useShare";
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages";
  import { copyToClipboard } from "$lib/utils/clipboard/copyToClipboard";
  import type { PersonaCardData } from "../cards/PersonaCardData";
  import YirPersonaCard from "../cards/YirPersonaCard.svelte";
  import YirScene from "./YirScene.svelte";

  const {
    id,
    index,
    card,
  }: {
    id: string;
    index: number;
    card: PersonaCardData;
  } = $props();

  const { share } = useShare({ id: "yir-2026", type: "card" });
  const { track } = useTrack(AnalyticsEvent.YirShareCard);

  const data = $derived({
    title: m.yir_2026_report_card_share_title({ persona: card.name }),
    text: m.yir_2026_report_card_share_text({ persona: card.name }),
    url: browser ? page.url.toString() : "",
  });

  const isShareable = $derived(
    browser && Boolean(navigator.canShare) && navigator.canShare(data),
  );

  let isCopied = $state(false);

  $effect(() => {
    if (!isCopied) return;

    const timeout = setTimeout(() => (isCopied = false), 2000);
    return () => clearTimeout(timeout);
  });

  const onShare = async () => {
    await share(data);
    track({ persona: card.persona });
  };

  const onCopy = async () => {
    try {
      await copyToClipboard(data.url);
    } catch {
      return;
    }

    isCopied = true;
    track({ persona: card.persona });
  };
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_report_card_kicker()}
  title={m.yir_2026_report_card_heading()}
  lead={m.yir_2026_report_card_caption()}
>
  <div class="yir-one-card">
    <div class="yir-one-card-art" data-reveal style:--d="calc(var(--yir-beat) * 2)">
      <YirPersonaCard {card} />
    </div>

    {#if browser}
      <div class="yir-one-card-actions" data-reveal style:--d="calc(var(--yir-beat) * 3)">
        {#if isShareable}
          <Button
            label={m.yir_2026_report_card_share_label()}
            variant="primary"
            style="flat"
            onclick={onShare}
          >
            {m.yir_2026_report_card_share()}
            {#snippet icon()}
              <ShareIcon />
            {/snippet}
          </Button>
        {:else}
          <Button
            label={m.yir_2026_report_card_copy_label()}
            variant="primary"
            style="flat"
            onclick={onCopy}
          >
            {isCopied
              ? m.yir_2026_report_card_copied()
              : m.yir_2026_report_card_copy()}
          </Button>
        {/if}
      </div>
    {/if}
  </div>
</YirScene>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  $page-mode: "(hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px)";

  .yir-one-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ni-32);
  }

  // Beside each other once the scene is wide enough, at any viewport.
  @container (min-width: 640px) {
    .yir-one-card {
      flex-direction: row;
      align-items: flex-end;
    }
  }

  .yir-one-card-art {
    flex: none;
    inline-size: min(100%, var(--ni-380));
  }

  .yir-one-card-actions {
    display: flex;
    align-items: center;

    // The review's own CTA colours (see YirReelCta): accent fill, page ink.
    :global(.trakt-button[data-variant][data-color]) {
      --color-background-button: var(--color-yir-accent);
      --color-foreground-button: var(--color-yir-background);
    }
  }

  // Page mode: the card is as tall as the screen allows, never taller.
  @media #{$page-mode} {
    .yir-one-card {
      gap: clamp(var(--ni-16), 3svh, var(--ni-32));
    }

    .yir-one-card-art {
      inline-size: min(100%, var(--ni-380), 34svh);
    }
  }
</style>
