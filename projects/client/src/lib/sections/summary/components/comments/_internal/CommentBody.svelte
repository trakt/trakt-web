<script lang="ts">
  import { lineClamp } from "$lib/components/text/lineClamp";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useAuth } from "$lib/features/auth/stores/useAuth";
  import Spoiler from "$lib/features/spoilers/components/Spoiler.svelte";
  import { spoilMeAnyway } from "$lib/features/spoilers/components/spoilMeAnyway";
  import type { MediaComment } from "$lib/requests/models/MediaComment";
  import MarkdownText from "$lib/sections/components/markdown/MarkdownText.svelte";
  import { useIsWatched } from "$lib/sections/media-actions/mark-as-watched/useIsWatched.ts";
  import type { CommentsProps } from "../CommentsProps.ts";
  import CommentGif from "./CommentGif.svelte";
  import { toCommentWatchProps } from "./toCommentWatchProps.ts";

  const maxPreviewLines = 3;

  type CommentBodyProps = {
    comment: MediaComment;
    variant: "full" | "preview";
    onClick?: () => void;
  } & CommentsProps;

  const { comment, variant, onClick, ...commentProps }: CommentBodyProps =
    $props();

  const watchProps = $derived(toCommentWatchProps(commentProps));
  const { isWatched } = $derived(useIsWatched(watchProps));
  const isBlurred = $derived(comment.isSpoiler && !$isWatched);

  const { track } = useTrack(AnalyticsEvent.SpoilerReveal);
  const trackReveal = () => track({ type: "comment" });

  // The header carries a menu for anyone signed in; the text stops short of it.
  const { isAuthorized } = useAuth();

  // A gif is a comment on its own, so the body can be empty.
  const hasText = $derived(comment.comment.trim().length > 0);
</script>

{#snippet commentText()}
  <MarkdownText
    text={comment.comment}
    showInlineSpoilers={comment.isSpoiler || $isWatched}
    onReveal={trackReveal}
  />
{/snippet}

{#snippet commentGif(variant: "full" | "preview")}
  {#if comment.gif}
    <CommentGif url={comment.gif.url} {variant} />
  {/if}
{/snippet}

{#if variant === "full"}
  <Spoiler {...watchProps}>
    <div
      class="trakt-comment trakt-comment-full"
      class:trakt-spoiler={isBlurred}
      data-menu-inset={$isAuthorized}
      use:spoilMeAnyway={{ onReveal: trackReveal }}
    >
      {@render commentText()}
      {@render commentGif("full")}
    </div>
  </Spoiler>
{:else}
  <button class="trakt-comment-preview" onclick={onClick}>
    <Spoiler {...watchProps} variant="persistent">
      <!--
        The gif is part of what a spoiler hides, so the blur sits on the row
        that holds both it and the text rather than on the text alone.
      -->
      <div class="trakt-comment-preview-row" class:trakt-spoiler={isBlurred}>
        {#if hasText}
          <div
            class="trakt-comment trakt-comment-preview-content"
            data-menu-inset={$isAuthorized}
            use:lineClamp={{ lines: maxPreviewLines }}
            style="--max-lines: {maxPreviewLines}"
          >
            {@render commentText()}
          </div>
        {/if}
        {@render commentGif("preview")}
      </div>
    </Spoiler>
  </button>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-comment {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    transition: var(--transition-increment) ease-in-out;
    transition-property: filter;

    &[data-menu-inset="true"] {
      padding-inline-end: var(--inset-comment-menu);
    }

    &:global(.trakt-spoiler) {
      @include spoiler-blur();

      cursor: pointer;
    }
  }

  .trakt-comment-full {
    line-height: 1.5;
  }

  .trakt-comment-preview {
    --preview-height: var(--ni-52);

    all: unset;
    -webkit-tap-highlight-color: transparent;
    cursor: pointer;
    // Grid rather than flex so the spoiler wrapper in between fills the card
    // on both axes, which is what the row below measures itself against.
    display: grid;
    height: var(--preview-height);

    .trakt-comment-preview-row {
      display: flex;
      align-items: flex-start;
      gap: var(--gap-xs);

      width: 100%;
      height: var(--preview-height);
      box-sizing: border-box;

      &:global(.trakt-spoiler) {
        @include spoiler-blur();
      }
    }

    .trakt-comment-preview-content {
      flex-grow: 1;
      min-width: 0;

      :global(*) {
        margin-block: 0;
      }

      :global(p) {
        line-height: calc(var(--preview-height) / var(--max-lines));
      }
    }
  }
</style>
