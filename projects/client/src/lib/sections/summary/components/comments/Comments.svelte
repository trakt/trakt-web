<script lang="ts">
  import { goto } from "$app/navigation";
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import { useToggler } from "$lib/components/toggles/useToggler";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import ListMetaInfo from "$lib/sections/components/ListMetaInfo.svelte";
  import CtaItem from "$lib/sections/lists/components/cta/CtaItem.svelte";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import CommentCard from "$lib/sections/summary/components/comments/CommentCard.svelte";
  import { writable } from "$lib/utils/store/WritableSubject.ts";
  import CommentLanguageSelect from "./_internal/CommentLanguageSelect.svelte";
  import AddCommentAction from "./_internal/comment-actions/AddCommentAction.svelte";
  import { commentsPlaceholder } from "./_internal/commentsPlaceholder.ts";
  import { useCommentLanguage } from "./_internal/useCommentLanguage.svelte.ts";
  import type { ActiveComment } from "./_internal/models/ActiveComment";
  import { useComments } from "./_internal/useComments";
  import type { CommentsProps } from "./CommentsProps";
  import AddReviewDrawerHost from "./drawers/AddReviewDrawerHost.svelte";

  const { media, ...props }: CommentsProps = $props();

  const { current: sortType, set, options } = useToggler("comment");

  const commentLanguage = useCommentLanguage();

  const { isLoading, list: comments } = $derived(
    useComments({
      slug: media.slug,
      sort: $sortType.value,
      language: commentLanguage.filter,
      ...props,
    }),
  );

  const { buildCommentsDrawerLink } = summaryDrawerNavigation();

  const isPostReviewOpen = writable(false);
  const onClosePostReview = () => isPostReviewOpen.set(false);

  const onDrilldown = (comment?: ActiveComment) => {
    const link = buildCommentsDrawerLink(comment);
    goto(link.href, {
      noScroll: link.noscroll,
      replaceState: link.replacestate,
    });
  };
</script>

{#snippet metaInfo()}
  <ListMetaInfo text={$sortType.text()} />
{/snippet}

<RenderFor audience="all">
  <SectionList
    id={{
      scope: `comments-list-${props.type}`,
      key: `${media.slug}-${$sortType.value}-${commentLanguage.value}`,
    }}
    items={$comments}
    title={m.list_title_comments()}
    --height-list="var(--height-comments-list)"
    {metaInfo}
    drilldown={{
      ...buildCommentsDrawerLink(),
      label: m.button_label_view_all_comments(),
      source: { id: "comments" },
    }}
  >
    {#snippet item(comment)}
      <CommentCard {comment} {media} {onDrilldown} {...props} />
    {/snippet}

    {#snippet empty()}
      {#if !$isLoading}
        <CtaItem
          cta={{
            type: "review",
            cover: media.cover.url.medium,
            status: commentsPlaceholder(commentLanguage.value),
            action: { onClick: () => isPostReviewOpen.set(true) },
          }}
          variant="placeholder"
        />
      {/if}
    {/snippet}

    {#snippet actions()}
      <Toggler
        value={$sortType.value}
        onChange={(value) => {
          set(value);
        }}
        {options}
      />

      <CommentLanguageSelect
        value={commentLanguage.value}
        onChange={commentLanguage.set}
      />

      <AddCommentAction
        onclick={() => {
          isPostReviewOpen.set(true);
        }}
      />
    {/snippet}
  </SectionList>

  {#if $isPostReviewOpen}
    <AddReviewDrawerHost
      onClose={onClosePostReview}
      onCommentPost={onDrilldown}
      mode="post"
      {media}
      {...props}
    />
  {/if}
</RenderFor>
