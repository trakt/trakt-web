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
     * the actions ruled off from the text.
     */
    surface?: "card" | "quiet";
  } & CommentsProps;

  const {
    comment,
    onDrilldown,
    media,
    header: externalHeader,
    surface = "card",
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

  <CommentBody
    {comment}
    {media}
    {...typeProps}
    variant="preview"
    onClick={() => onDrilldown({ id: comment.id, isReplying: false })}
  />

  {#snippet footer()}
    <div class="trakt-comment-footer" data-surface={surface}>
      <CommentFooter>
        <ReactAction {comment} />
        <ViewRepliesAction {comment} {onDrilldown} />
      </CommentFooter>
    </div>
  {/snippet}
</TextCard>

<style>
  .trakt-comment-footer[data-surface="quiet"] {
    margin-inline: var(--ni-neg-20);
    padding-inline: var(--ni-20);
    box-shadow: inset 0 var(--ni-1) 0
      color-mix(in srgb, var(--color-foreground) 6%, transparent);
  }
</style>
