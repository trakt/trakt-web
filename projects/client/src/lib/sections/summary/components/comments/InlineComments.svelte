<script lang="ts">
  import PaginatedList from "$lib/components/lists/PaginatedList.svelte";
  import { useConfirm } from "$lib/features/confirmation/useConfirm.ts";
  import type { CommentSortType } from "$lib/requests/models/CommentSortType.ts";
  import CtaItem from "$lib/sections/lists/components/cta/CtaItem.svelte";
  import { COMMENTS_DRILL_SIZE } from "$lib/utils/constants";
  import type { CommentsProps } from "./CommentsProps.ts";
  import { commentsPlaceholder } from "./_internal/commentsPlaceholder.ts";
  import { useComments } from "./_internal/useComments.ts";
  import { isReplyingTo } from "./drawers/isReplyingTo.ts";
  import { useActiveComment } from "./drawers/useActiveComment.ts";
  import CommentThreadCard from "./drawers/CommentThreadCard.svelte";

  const {
    media,
    sort,
    language,
    onAddReview,
    ...props
  }: CommentsProps & {
    sort: CommentSortType;
    language?: string;
    onAddReview: () => void;
  } = $props();

  const { confirm } = useConfirm();
  const { reset, setReplying, registerDraft, activeComment } = useActiveComment(
    { confirm },
  );
</script>

<div class="trakt-comment-threads-list">
  <PaginatedList
    type={`inline-comments-${sort}-${language ?? "all"}`}
    target="default"
    useList={() =>
      useComments({
        slug: media.slug,
        limit: COMMENTS_DRILL_SIZE,
        sort,
        language,
        ...props,
      })}
  >
    {#snippet items(items, isLoading)}
      {#if items.length === 0 && !isLoading}
        <CtaItem
          cta={{
            type: "review",
            cover: media.cover.url.medium,
            status: commentsPlaceholder(language),
            action: { onClick: onAddReview },
          }}
          variant="placeholder"
        />
      {:else}
        {#each items as comment (comment.id)}
          <CommentThreadCard
            {comment}
            {media}
            {reset}
            {setReplying}
            {registerDraft}
            {...props}
            isReplying={isReplyingTo($activeComment, comment.id)}
            shouldScrollIntoView={false}
          />
        {/each}
      {/if}
    {/snippet}
  </PaginatedList>
</div>

<style>
  .trakt-comment-threads-list {
    --width-cta-list-placeholder-card: 100%;

    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    :global(.trakt-paginated-list) {
      display: flex;
      flex-direction: column;
      gap: var(--gap-s);
    }
  }
</style>
