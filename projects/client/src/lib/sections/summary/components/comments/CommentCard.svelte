<script lang="ts">
  import type { MediaComment } from "$lib/requests/models/MediaComment";
  import type { Snippet } from "svelte";
  import TextCard from "$lib/sections/components/text-card/TextCard.svelte";
  import ReactAction from "./_internal/comment-actions/ReactAction.svelte";
  import ViewRepliesAction from "./_internal/comment-actions/ViewRepliesAction.svelte";
  import CommentBody from "./_internal/CommentBody.svelte";
  import CommentFooter from "./_internal/CommentFooter.svelte";
  import CommentHeader from "./_internal/CommentHeader.svelte";
  import type { ActiveComment } from "./_internal/models/ActiveComment";
  import type { CommentsProps } from "./CommentsProps";

  type CommentCardProps = {
    comment: MediaComment;
    onDrilldown: (comment: ActiveComment) => void;
    header?: Snippet;
    /**
     * `quiet` is the review section's card: a faint wash and hairline, with
     * the text and the actions on the card's own edge instead of under the name.
     */
    surface?: "bare" | "quiet";
  } & CommentsProps;

  const {
    comment,
    onDrilldown,
    media,
    header: externalHeader,
    surface = "bare",
    ...typeProps
  }: CommentCardProps = $props();
</script>

<TextCard
  {surface}
  --width-card="var(--width-comment-card)"
  --height-card="var(--height-comment-card)"
>
  {#snippet header()}
    {#if externalHeader}
      {@render externalHeader()}
    {:else}
      <CommentHeader {comment} {media} {...typeProps} />
    {/if}
  {/snippet}

  <div class="trakt-comment-indent" data-surface={surface}>
    <CommentBody
      {comment}
      {media}
      {...typeProps}
      variant="preview"
      onClick={() => onDrilldown({ id: comment.id, isReplying: false })}
    />
  </div>

  {#snippet footer()}
    <div class="trakt-comment-indent" data-surface={surface} data-part="footer">
      <CommentFooter>
        <ReactAction {comment} />
        <ViewRepliesAction {comment} {onDrilldown} />
      </CommentFooter>
    </div>
  {/snippet}
</TextCard>

<style>
  /* Under the author's name, not under the avatar. */
  .trakt-comment-indent {
    padding-inline-start: var(--indent-comment-body);
    min-width: 0;

    &[data-surface="quiet"] {
      padding-inline-start: 0;
    }
  }

  /* Rules the actions off from the text, edge to edge across the card. */
  .trakt-comment-indent[data-surface="quiet"][data-part="footer"] {
    margin-inline: var(--ni-neg-20);
    padding-inline: var(--ni-20);
    box-shadow: inset 0 var(--ni-1) 0
      color-mix(in srgb, var(--color-foreground) 6%, transparent);
  }
</style>
