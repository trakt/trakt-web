<script lang="ts">
  import PaginatedList from "$lib/components/lists/PaginatedList.svelte";
  import FadedRule from "$lib/components/rule/FadedRule.svelte";
  import type { MediaComment } from "$lib/requests/models/MediaComment";
  import type { PaginatableStore } from "$lib/sections/lists/drilldown/PaginatableStore";
  import type { ActiveComment } from "../../_internal/models/ActiveComment";
  import type { CommentsProps } from "../../CommentsProps";
  import CommentThreadCard from "../CommentThreadCard.svelte";
  import { THREAD_LIST_CLASS } from "../constants";
  import { isReplyingTo } from "../isReplyingTo";
  import type { useActiveComment } from "../useActiveComment";

  type ReviewsDrawerShellProps = {
    source?: ActiveComment;
    useList: PaginatableStore<MediaComment, string>;
    activeCommentState: ReturnType<typeof useActiveComment>;
  } & CommentsProps;

  const {
    source,
    useList,
    activeCommentState,
    media,
    ...props
  }: ReviewsDrawerShellProps = $props();

  const { reset, setReplying, registerDraft, activeComment } =
    $derived(activeCommentState);
</script>

<div class={THREAD_LIST_CLASS}>
  <PaginatedList type="reviews" target="parent" {useList}>
    {#snippet items(items)}
      {#each items as comment, index (comment.id)}
        <!-- The cards have no surface of their own, so a faded hairline
             marks where one review ends. -->
        {#if index > 0}
          <FadedRule length="half" />
        {/if}
        <CommentThreadCard
          {comment}
          {media}
          {reset}
          {setReplying}
          {registerDraft}
          {...props}
          isReplying={isReplyingTo($activeComment, comment.id)}
          shouldScrollIntoView={comment.id === source?.id}
          showReplies={comment.id === source?.id && source.showReplies}
        />
      {/each}
    {/snippet}
  </PaginatedList>
</div>

<style>
  .trakt-comment-threads-list {
    overflow-y: auto;
    overscroll-behavior: contain;
    position: relative;

    padding: var(--ni-4);

    :global(.trakt-paginated-list) {
      display: flex;
      flex-direction: column;
      gap: var(--gap-s);
    }
  }
</style>
