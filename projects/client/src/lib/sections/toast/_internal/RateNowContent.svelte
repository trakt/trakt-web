<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import AutoCloseButton from "$lib/components/buttons/AutoCloseButton.svelte";
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import MediaReactionsBadge from "$lib/features/media-reactions/MediaReactionsBadge.svelte";
  import { m } from "$lib/features/i18n/messages";
  import type { LastWatchedItem } from "$lib/features/toast/models/LastWatchedItem";
  import { SHARE_PROMPT_DURATION } from "$lib/features/toast/constants/index.ts";
  import { useLastWatched } from "$lib/features/toast/useLastWatched";
  import RateNow from "$lib/sections/summary/components/rating/RateNow.svelte";
  import { shuffle } from "$lib/utils/array/shuffle";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { onDestroy, onMount } from "svelte";
  import { getToastTitle } from "./getToastTitle";
  import type { RateNowContentProps } from "./RateNowContentProps";
  import ToastItemCard from "./ToastItemCard.svelte";

  const { lastWatched, onShow, onHold, onRelease }: RateNowContentProps =
    $props();

  let interactionCounter = $state(0);
  let isReacting = $state(false);

  const { dismiss } = useLastWatched();

  onMount(() => onShow(lastWatched));
  onDestroy(() => onRelease());

  const ratingPrompts = [
    m.text_rating_prompt_1(),
    m.text_rating_prompt_2(),
    m.text_rating_prompt_3(),
    m.text_rating_prompt_4(),
    m.text_rating_prompt_5(),
    m.text_rating_prompt_6(),
    m.text_rating_prompt_7(),
    m.text_rating_prompt_8(),
  ] as const;

  const title = $derived(getToastTitle(lastWatched));
  const ratingPrompt = $derived(shuffle(ratingPrompts).at(0));
  const prompt = $derived(
    interactionCounter > 0 ? m.text_share_prompt() : ratingPrompt,
  );

  const handleDismiss = () => {
    const item: LastWatchedItem | null = lastWatched;
    if (!item) return;

    dismiss(item.media.id, item.type);
    onRelease();
  };

  const handleInteraction = () => {
    interactionCounter += 1;
    onHold(lastWatched);
  };
</script>

<div class="trakt-now-playing-container">
  <ToastItemCard item={lastWatched} variant="poster" />

  <div class="trakt-now-playing-content">
    <div class="trakt-rate-now-header">
      <div class="trakt-rate-now-titles">
        <span class="trakt-verdict secondary">{prompt}</span>
        <p class="trakt-title ellipsis bold">{title}</p>
      </div>
      <div class="trakt-rate-now-actions">
        {#if interactionCounter > 0}
          {#key interactionCounter}
            <AutoCloseButton
              onclick={handleDismiss}
              label={m.button_label_dismiss()}
              durationMs={SHARE_PROMPT_DURATION}
              persistent={isReacting}
            />
          {/key}
        {:else}
          <ActionButton
            onclick={handleDismiss}
            label={m.button_label_dismiss()}
            style="ghost"
            size="small"
          >
            <CloseIcon />
          </ActionButton>
        {/if}
      </div>
    </div>
    <div class="trakt-rate-now-container">
      <RateNow
        {...lastWatched}
        variant="allow"
        source="watched-prompt"
        onclick={handleInteraction}
      />
      <div class="rate-now-reaction">
        <MediaReactionsBadge
          type={lastWatched.type}
          slug={lastWatched.media.slug}
          id={lastWatched.media.id}
          variant="compact"
          source="watched-prompt"
          onReact={handleInteraction}
          onOpenChange={(isOpen) => (isReacting = isOpen)}
        />
      </div>
      <ShareButton
        size="small"
        title={lastWatched.media.title}
        urlOverride={UrlBuilder.media(lastWatched.type, lastWatched.media.slug)}
        source={{ id: "watched-prompt", type: lastWatched.type }}
      />
    </div>
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-now-playing-container {
    display: flex;
    gap: var(--gap-m);

    width: 100%;
  }

  .trakt-now-playing-content {
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    flex-grow: 1;
    min-width: 0;
    gap: var(--gap-xxs);
  }

  .trakt-rate-now-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--gap-m);
    contain: inline-size;
  }

  .trakt-rate-now-titles {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);
    flex: 1;
    min-width: 0;
  }

  .trakt-rate-now-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--gap-xs);

    :global(.trakt-rate-now) {
      justify-content: flex-start;
    }

    .rate-now-reaction {
      display: flex;
    }

    :global(.trakt-snackbar) & .rate-now-reaction {
      margin-inline-start: calc(-1 * var(--ni-6));
    }

    @mixin fit-row {
      gap: var(--gap-s);

      .rate-now-reaction {
        margin-inline-start: calc(-1 * var(--ni-6));
      }
    }

    @include for-tablet-lg {
      @include fit-row;
    }

    @include for-desktop {
      @include fit-row;
    }

    @include for-tablet-sm-and-below {
      :global(.trakt-rate-actions) {
        gap: var(--gap-micro);
      }
    }
  }
</style>
