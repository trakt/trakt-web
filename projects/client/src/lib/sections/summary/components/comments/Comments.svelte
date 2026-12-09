<script lang="ts">
  import { goto } from "$app/navigation";
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import type { ToggleOption } from "$lib/components/toggles/ToggleOption.ts";
  import { useToggler } from "$lib/components/toggles/useToggler";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import ListMetaInfo from "$lib/sections/components/ListMetaInfo.svelte";
  import type { CommentSortType } from "$lib/requests/models/CommentSortType.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import CommentCard from "$lib/sections/summary/components/comments/CommentCard.svelte";
  import { writable } from "$lib/utils/store/WritableSubject.ts";
  import CommentLanguageSelect from "./_internal/CommentLanguageSelect.svelte";
  import AddCommentAction from "./_internal/comment-actions/AddCommentAction.svelte";
  import { findOwnReview } from "./_internal/findOwnReview.ts";
  import { hoistOwnComments } from "./_internal/hoistOwnComments.ts";
  import { isOwnComment } from "./_internal/isOwnComment.ts";
  import { useOwnReviews } from "./_internal/useOwnReviews.ts";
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

  const { user } = useUser();
  const { entries: ownReviews } = useOwnReviews();

  /*
    Your reviews of this title, for the "Yours" filter. Your review activity
    supplies it because a review with no likes sorts last under "popular", so
    the loaded page may not carry it; the page's own copy wins when it does,
    for its live counts. Seasons are not in that activity, so there it only
    ever finds what the loaded page holds.
  */
  const ownComments = $derived.by(() => {
    const userId = $user?.id;
    if (userId == null) return [];

    return hoistOwnComments({
      comments: $comments,
      userId,
      ownReview: findOwnReview({
        entries: $ownReviews,
        slug: media.slug,
        ...props,
      }),
    }).filter((comment) => isOwnComment(comment, userId));
  });

  const hasOwnComments = $derived(ownComments.length > 0);

  let isYoursSelected = $state(false);
  const isYoursView = $derived(isYoursSelected && hasOwnComments);

  const yoursOption: ToggleOption<"yours"> = {
    value: "yours",
    text: m.button_text_own_comments,
    label: m.button_label_own_comments,
  };

  const filterOptions: ToggleOption<CommentSortType | "yours">[] = $derived(
    hasOwnComments ? [...options, yoursOption] : options,
  );

  const filterValue = $derived(isYoursView ? "yours" : $sortType.value);
  const visibleComments = $derived(isYoursView ? ownComments : $comments);

  const onFilterChange = (value: CommentSortType | "yours") => {
    isYoursSelected = value === "yours";
    if (value !== "yours") set(value);
  };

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
  <ListMetaInfo text={isYoursView ? yoursOption.text() : $sortType.text()} />
{/snippet}

{#snippet titleBadge()}
  <AddCommentAction onclick={() => isPostReviewOpen.set(true)} />
{/snippet}

<RenderFor audience="all">
  <SectionList
    id={{
      scope: `comments-list-${props.type}`,
      key: `${media.slug}-${filterValue}-${commentLanguage.value}`,
    }}
    items={visibleComments}
    title={m.list_title_comments()}
    --height-list="var(--height-comments-list)"
    {metaInfo}
    {titleBadge}
    drilldown={{
      ...buildCommentsDrawerLink(),
      label: m.button_label_view_all_comments(),
      source: { id: "comments" },
    }}
  >
    {#snippet item(comment)}
      <CommentCard
        {comment}
        {media}
        {onDrilldown}
        surface="quiet"
        {...props}
      />
    {/snippet}

    {#snippet empty()}
      {#if !$isLoading}
        <p>{commentsPlaceholder(commentLanguage.value)}</p>
      {/if}
    {/snippet}

    {#snippet actions()}
      <Toggler
        value={filterValue}
        onChange={onFilterChange}
        options={filterOptions}
      />

      <CommentLanguageSelect
        value={commentLanguage.value}
        onChange={commentLanguage.set}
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
