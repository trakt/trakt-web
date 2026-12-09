<script lang="ts">
  import PaginatedList from "$lib/components/lists/PaginatedList.svelte";
  import type { MediaComment } from "$lib/requests/models/MediaComment";
  import type { PaginatableStore } from "$lib/sections/lists/drilldown/PaginatableStore";
  import type { ActiveComment } from "../../_internal/models/ActiveComment";
  import type { CommentsProps } from "../../CommentsProps";
  import CommentThreadCard from "../CommentThreadCard.svelte";
  import { STAGE_SCROLL_CLASS, THREAD_LIST_CLASS } from "../constants";
  import { isReplyingTo } from "../isReplyingTo";
  import type { useActiveComment } from "../useActiveComment";

  type ReviewsDrawerShellProps = {
    source?: ActiveComment;
    useList: PaginatableStore<MediaComment, string>;
    activeCommentState: ReturnType<typeof useActiveComment>;
    /** On the stage sheet the sheet itself is the only scroller. */
    isStage?: boolean;
  } & CommentsProps;

  const {
    source,
    useList,
    activeCommentState,
    media,
    isStage = false,
    ...props
  }: ReviewsDrawerShellProps = $props();

  const { reset, setReplying, registerDraft, activeComment } =
    $derived(activeCommentState);
</script>

<div class={THREAD_LIST_CLASS} data-stage={isStage}>
  <PaginatedList
    type="reviews"
    target={isStage ? "scroller" : "parent"}
    {useList}
  >
    {#snippet items(items)}
      {#each items as comment (comment.id)}
        <CommentThreadCard
          {comment}
          {media}
          {reset}
          {setReplying}
          {registerDraft}
          {...props}
          scrollContainerClass={isStage ? STAGE_SCROLL_CLASS : THREAD_LIST_CLASS}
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

    &[data-stage="true"] {
      overflow-y: visible;
      overscroll-behavior: auto;
      padding: 0;
    }

    :global(.trakt-paginated-list) {
      display: flex;
      flex-direction: column;
      gap: var(--gap-s);
    }
  }
</style>
