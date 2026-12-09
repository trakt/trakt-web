<script lang="ts">
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Button from "$lib/components/buttons/Button.svelte";
  import Modal from "$lib/components/dialogs/Modal.svelte";
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import Switch from "$lib/components/toggles/Switch.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import HistoryShareCard from "$lib/features/share/HistoryShareCard.svelte";
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import { onMount } from "svelte";
  import {
    canShareImageFiles,
    useHistoryShareExport,
  } from "./useHistoryShareExport.ts";
  import { useHistoryShareData } from "./useHistoryShareData.ts";

  type HistoryShareSheetProps = {
    entry: HistoryEntry;
    note: string | Nil;
    onClose: () => void;
  };

  const { entry, note, onClose }: HistoryShareSheetProps = $props();

  const { track } = useTrack(AnalyticsEvent.HistoryShareOpen);
  const { user } = useUser();
  const data = useHistoryShareData({ entry, note });
  const { copyLink, saveImage, shareImage } = useHistoryShareExport({
    entry,
    shareCode: () => $user.shareCode,
  });

  const CARD_WIDTH = 360;
  const CARD_HEIGHT = 640;
  const PHONE_BREAKPOINT = 480;
  const DESKTOP_CHROME = 96;
  const PHONE_GUTTER = 32;
  const PHONE_CARD_HEIGHT_SHARE = 0.52;

  let viewportWidth = $state(1280);
  let viewportHeight = $state(800);
  let showRating = $state(true);
  let reviewChoice = $state<boolean | null>(null);
  let showDate = $state(true);
  let showRewatch = $state(true);
  let showPrivateNote = $state(false);
  let canShareFiles = $state(false);

  const isPhone = $derived(viewportWidth <= PHONE_BREAKPOINT);
  const scale = $derived(
    isPhone
      ? Math.min(
          (viewportWidth - PHONE_GUTTER) / CARD_WIDTH,
          (viewportHeight * PHONE_CARD_HEIGHT_SHARE) / CARD_HEIGHT,
        )
      : Math.min(1, (viewportHeight - DESKTOP_CHROME) / CARD_HEIGHT),
  );

  const showReview = $derived(reviewChoice ?? !$data?.reviewIsSpoiler);
  const hasReview = $derived(Boolean($data?.review?.trim()));
  const hasNote = $derived(Boolean(note?.trim()));
  const toggles = $derived({
    showRating,
    showReview: showReview && hasReview,
    showDate,
    showRewatch,
    showNote: showPrivateNote && hasNote,
  });

  function syncViewport() {
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;
  }

  onMount(() => {
    syncViewport();
    canShareFiles = canShareImageFiles();
    track({ type: entry.type });
    window.addEventListener("resize", syncViewport);

    return () => window.removeEventListener("resize", syncViewport);
  });
</script>

<Modal {onClose}>
  <div class="history-share-sheet">
    <div
      class="history-share-preview"
      style="width: {CARD_WIDTH * scale}px; height: {CARD_HEIGHT * scale}px;"
    >
      {#if $data}
        <HistoryShareCard data={$data} {...toggles} {scale} />
      {/if}
    </div>

    <div class="history-share-controls">
      <div class="history-share-header">
        <h2 class="history-share-title">{m.label_history_share_title()}</h2>
        <ActionButton
          label={m.button_label_close()}
          color="default"
          style="ghost"
          onclick={onClose}
        >
          <CloseIcon />
        </ActionButton>
      </div>

      <div class="history-share-options">
        <span class="label secondary">
          {m.label_history_share_show_on_card()}
        </span>

        <label class="history-share-option">
          <span>{m.label_history_share_rating()}</span>
          <Switch
            label={m.label_history_share_rating()}
            checked={showRating}
            onclick={() => (showRating = !showRating)}
          />
        </label>

        {#if hasReview}
          <label class="history-share-option">
            <span>{m.label_history_share_review()}</span>
            <Switch
              label={m.label_history_share_review()}
              checked={showReview}
              onclick={() => (reviewChoice = !showReview)}
            />
          </label>
        {/if}

        <label class="history-share-option">
          <span>{m.label_history_share_watch_date()}</span>
          <Switch
            label={m.label_history_share_watch_date()}
            checked={showDate}
            onclick={() => (showDate = !showDate)}
          />
        </label>

        <label class="history-share-option">
          <span>{m.label_history_share_rewatch_count()}</span>
          <Switch
            label={m.label_history_share_rewatch_count()}
            checked={showRewatch}
            onclick={() => (showRewatch = !showRewatch)}
          />
        </label>

        {#if hasNote}
          <label class="history-share-option">
            <span>{m.label_history_share_private_note()}</span>
            <Switch
              label={m.label_history_share_private_note()}
              checked={showPrivateNote}
              onclick={() => (showPrivateNote = !showPrivateNote)}
            />
          </label>
        {/if}
      </div>

      <div class="history-share-actions">
        <div class="history-share-action" data-tone="neutral">
          <Button
            label={m.button_label_history_share_copy_link()}
            shape="pill"
            text="none"
            onclick={copyLink}
          >
            {m.button_label_history_share_copy_link()}
          </Button>
        </div>
        <div class="history-share-action" data-tone="neutral">
          <Button
            label={m.button_label_history_share_save_image()}
            shape="pill"
            text="none"
            disabled={!$data}
            onclick={() => $data && saveImage({ data: $data, toggles })}
          >
            {m.button_label_history_share_save_image()}
          </Button>
        </div>
        {#if canShareFiles}
          <div class="history-share-action" data-tone="primary">
            <Button
              label={m.button_label_history_share_share()}
              shape="pill"
              text="none"
              disabled={!$data}
              onclick={() => $data && shareImage({ data: $data, toggles })}
            >
              {m.button_label_history_share_share()}
            </Button>
          </div>
        {/if}
      </div>
    </div>
  </div>
</Modal>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  :global(.trakt-modal:has(.history-share-sheet)) {
    width: min(
      calc(var(--ni-360) + var(--ni-360) + var(--gap-xl) + 2 * var(--gap-l)),
      calc(100dvw - 2 * var(--modal-inset))
    );
    padding: var(--gap-l);

    @include for-mobile {
      inset: 0;
      transform: none;
      width: 100dvw;
      height: 100dvh;
      padding: var(--gap-m);
      border-radius: 0;
      overflow-y: auto;
    }
  }

  .history-share-sheet {
    display: flex;
    gap: var(--gap-xl);

    @include for-mobile {
      flex-direction: column;
      align-items: center;
      gap: var(--gap-m);
    }
  }

  .history-share-preview {
    flex-shrink: 0;
    overflow: hidden;
    border-radius: var(--border-radius-xl);
    box-shadow: var(--shadow-dialog);
  }

  .history-share-controls {
    display: flex;
    flex-direction: column;
    gap: var(--gap-l);
    flex: 1;
    min-width: 0;

    @include for-mobile {
      align-self: stretch;
      flex-grow: 1;
    }
  }

  .history-share-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .history-share-title {
    font-size: var(--font-size-title);
    font-weight: 800;
  }

  .history-share-options {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
    flex: 1;
  }

  .history-share-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-m);
    min-height: var(--ni-44);
    cursor: pointer;

    span {
      font-weight: 600;
    }
  }

  .history-share-action[data-tone="neutral"]
    :global(.trakt-button[data-color][data-variant]) {
    --color-background-button: color-mix(
      in srgb,
      var(--color-foreground) 10%,
      transparent
    );
    --color-foreground-button: var(--color-foreground);
  }

  .history-share-action[data-tone="primary"]
    :global(.trakt-button[data-color][data-variant]) {
    --color-background-button: var(--color-foreground);
    --color-foreground-button: var(--color-background);
  }

  .history-share-action :global(.trakt-button[data-color][data-variant]) {
    padding-inline: var(--ni-16);
  }

  .history-share-actions {
    display: flex;
    flex-wrap: nowrap;
    gap: var(--gap-s);
    justify-content: flex-end;

    @include for-mobile {
      position: sticky;
      bottom: 0;
      padding-block: var(--gap-m);
      background-color: var(--color-modal-background);
    }
  }
</style>
