<script lang="ts">
  import StageDrawer from "$lib/components/drawer/StageDrawer.svelte";
  import { useIsStageSheet } from "$lib/components/drawer/useIsStageSheet.ts";
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import { useToggler } from "$lib/components/toggles/useToggler";
  import { useConfirm } from "$lib/features/confirmation/useConfirm.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { COMMENTS_DRILL_SIZE } from "$lib/utils/constants";
  import { writable } from "svelte/store";
  import type { CommentsProps } from "../CommentsProps";
  import CommentLanguageSelect from "../_internal/CommentLanguageSelect.svelte";
  import { useCommentLanguage } from "../_internal/useCommentLanguage.svelte.ts";
  import type { ActiveComment } from "../_internal/models/ActiveComment";
  import { useComments } from "../_internal/useComments";
  import ReviewsDrawerShell from "./_internal/ReviewsDrawerShell.svelte";
  import { useActiveComment } from "./useActiveComment.ts";

  type CommentsDrawerProps = {
    source?: ActiveComment;
    onClose: () => void;
  } & CommentsProps;

  const { onClose, source, media, ...props }: CommentsDrawerProps = $props();

  const { current: sortType, set, options } = useToggler("comment");

  const commentLanguage = useCommentLanguage();

  const isOpened = writable(false);
  const isStageSheet = useIsStageSheet();

  const { confirm } = useConfirm();
  const activeCommentState = $derived(useActiveComment({ source, confirm }));
</script>

{#snippet controls()}
  <Toggler value={$sortType.value} onChange={set} {options} />
  <CommentLanguageSelect
    value={commentLanguage.value}
    onChange={commentLanguage.set}
  />
{/snippet}

<StageDrawer
  onClose={() => activeCommentState.discardDraftThen(onClose)}
  title={$isStageSheet ? m.list_title_comments() : m.dialog_title_comment()}
  size="tall"
  metaInfo={$isStageSheet ? undefined : $sortType.text()}
  onOpened={() => isOpened.set(true)}
  badge={$isStageSheet ? undefined : controls}
  hero={{ src: media.cover.url.medium, alt: media.title }}
  heading={media.title}
  controls={$isStageSheet ? controls : undefined}
  scrollResetKey={`${$sortType.value}-${commentLanguage.filter}`}
>
  {#if $isOpened}
    <ReviewsDrawerShell
      {source}
      {activeCommentState}
      useList={() =>
        useComments({
          slug: media.slug,
          limit: COMMENTS_DRILL_SIZE,
          sort: $sortType.value,
          language: commentLanguage.filter,
          ...props,
        })}
      {media}
      {...props}
      isStage={$isStageSheet}
    />
  {/if}
</StageDrawer>
