<script lang="ts">
  import AutoCloseButton from "$lib/components/buttons/AutoCloseButton.svelte";
  import Button from "$lib/components/buttons/Button.svelte";
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { m } from "$lib/features/i18n/messages.ts";
  import MediaReactionsBadge from "$lib/features/media-reactions/MediaReactionsBadge.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { onMount } from "svelte";
  import ToastItemCard from "./_internal/ToastItemCard.svelte";
  import type { WatchlistPromptProps } from "./_internal/WatchlistPromptProps.ts";

  const { media, message, action, durationMs, onClose }: WatchlistPromptProps =
    $props();

  let interactionCounter = $state(0);
  let isReacting = $state(false);

  const { track } = useTrack(AnalyticsEvent.SharePrompt);

  onMount(() => track({ source: "watchlist-prompt", type: media.type }));
</script>

<div class="trakt-watchlist-prompt">
  <ToastItemCard item={{ type: media.type, media }} variant="poster" />

  <div class="watchlist-prompt-content">
    <div class="watchlist-prompt-header">
      <div class="watchlist-prompt-titles">
        <span class="secondary">{message}</span>
        <p class="ellipsis bold">{media.title}</p>
      </div>
      {#key interactionCounter}
        <AutoCloseButton
          onclick={onClose}
          label={m.button_label_dismiss()}
          {durationMs}
          persistent={isReacting}
        />
      {/key}
    </div>

    <div class="watchlist-prompt-actions">
      <ShareButton
        style="button"
        title={media.title}
        urlOverride={UrlBuilder.media(media.type, media.slug)}
        source={{ id: "watchlist-prompt", type: media.type }}
        onclick={onClose}
      />
      <MediaReactionsBadge
        type={media.type}
        slug={media.slug}
        id={media.id}
        variant="compact"
        source="watchlist-prompt"
        onReact={() => (interactionCounter += 1)}
        onOpenChange={(isOpen) => (isReacting = isOpen)}
      />
      {#if action}
        <div class="watchlist-prompt-secondary">
          <Button
            size="small"
            variant="primary"
            color="purple"
            style="ghost"
            label={action.label}
            onclick={action.onAction}
          >
            {action.text}
          </Button>
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .trakt-watchlist-prompt {
    display: flex;
    gap: var(--gap-m);
    width: 100%;
  }

  .watchlist-prompt-content {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex-grow: 1;
    min-width: 0;
    gap: var(--gap-xxs);
  }

  .watchlist-prompt-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--gap-m);
  }

  .watchlist-prompt-titles {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);
    flex: 1;
    min-width: 0;
  }

  .watchlist-prompt-actions {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
    height: var(--ni-40);
  }

  .watchlist-prompt-secondary {
    margin-inline-start: auto;
  }
</style>
