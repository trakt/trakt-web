<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import DismissibleError from "$lib/components/errors/DismissibleError.svelte";
  import Form from "$lib/components/form/Form.svelte";
  import FormRichTextArea from "$lib/components/form/FormRichTextArea.svelte";
  import type { RichTextMention } from "$lib/components/rich-text/RichTextMention.ts";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType.ts";
  import { useConfirm } from "$lib/features/confirmation/useConfirm.ts";
  import GifButton from "$lib/features/gif-picker/GifButton.svelte";
  import { klipyCustomerId } from "$lib/features/gif-picker/klipyCustomerId.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaComment } from "$lib/requests/models/MediaComment.ts";
  import { toTranslatedErrorComment } from "$lib/utils/formatting/string/toTranslatedErrorComment.ts";
  import { iffy } from "$lib/utils/function/iffy.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import MentionImage from "../_internal/MentionImage.svelte";
  import ComposerGif from "../_internal/comment-input/ComposerGif.svelte";
  import SpoilerSwitch from "../_internal/comment-input/SpoilerSwitch.svelte";
  import { toCommentDraftGif } from "../_internal/comment-input/toCommentDraftGif.ts";
  import type { ActiveComment } from "../_internal/models/ActiveComment.ts";
  import type { CommentDraftGif } from "../_internal/models/CommentDraftGif.ts";
  import { reportGifShare } from "../_internal/reportGifShare.ts";
  import { toGifSuggestedQuery } from "../_internal/toGifSuggestedQuery.ts";
  import { useMediaMentions } from "../_internal/useMediaMentions.ts";
  import {
    type UseAddCommentProps,
    usePostComment,
  } from "../_internal/usePostComment.ts";
  import type { CommentsProps } from "../CommentsProps.ts";

  import { isReviewValid } from "./isReviewValid.ts";

  type PostMode = {
    mode: "post";
  };

  type EditMode = {
    mode: "edit";
    comment: MediaComment;
  };

  type AddReviewDrawerProps = {
    onClose: () => void;
    onCommentPost: (comment: ActiveComment) => void;
  } & CommentsProps &
    (PostMode | EditMode);

  const { onClose, onCommentPost, media, ...rest }: AddReviewDrawerProps =
    $props();

  const isEditing = $derived(rest.mode === "edit");

  const initialComment = iffy(() =>
    rest.mode === "edit" ? rest.comment.comment : "",
  );
  const initialIsSpoiler = iffy(() =>
    rest.mode === "edit" ? rest.comment.isSpoiler : false,
  );
  // A stored gif is its own preview - the picker's lighter variant is only
  // known while the comment is being written.
  const initialGif = iffy((): CommentDraftGif | null => {
    if (rest.mode !== "edit" || !rest.comment.gif) {
      return null;
    }

    const { url } = rest.comment.gif;
    return { url, previewUrl: url };
  });

  let isOpen = $state(true);
  let comment = $state(initialComment);
  let isSpoiler = $state(initialIsSpoiler);
  let gif = $state(initialGif);

  const hasContent = $derived(comment.trim() !== "" || gif != null);

  const hasChanges = $derived(
    comment.trim() !== initialComment.trim() ||
      gif?.url !== initialGif?.url ||
      (hasContent && isSpoiler !== initialIsSpoiler),
  );

  const { confirm } = useConfirm();

  function close() {
    isOpen = false;
    onClose();
  }

  function handleClose() {
    if (!hasChanges) {
      close();
      return;
    }

    confirm({
      type: ConfirmationType.DiscardChanges,
      onConfirm: close,
    })();
  }

  const customerId = klipyCustomerId();

  // A gif waives the word minimum, and native validity only re-reads the
  // textarea on input - so the submit gate is spelled out here instead.
  const isSubmittable = $derived(gif != null || isReviewValid(comment));

  const { postComment, isCommenting, error } = usePostComment();
  const { mentions } = useMediaMentions(
    fromRune(() => ({ ...rest, slug: media.slug })),
  );

  const commentProps = $derived.by((): UseAddCommentProps => {
    if (rest.mode === "edit") {
      return {
        commentType: "edit",
        id: rest.comment.id,
        type: rest.type,
      };
    }

    return {
      commentType: "post",
      media,
      ...rest,
    };
  });

  async function handleSubmit() {
    const response = await postComment({
      comment: comment.trim(),
      gif: gif ? { url: gif.url, slug: gif.slug } : null,
      isSpoiler,
      ...commentProps,
    });

    if ($error || !response) {
      return;
    }

    reportGifShare({ gif, customerId });

    onCommentPost({
      id: response.id,
      isReplying: false,
    });

    if (isOpen) {
      onClose();
    }
  }
</script>

{#snippet actions()}
  <GifButton
    source="review"
    disabled={$isCommenting}
    suggestedQuery={toGifSuggestedQuery(media)}
    onSelect={(selected) => (gif = toCommentDraftGif(selected))}
  />
{/snippet}

{#snippet mentionImage(mention: RichTextMention)}
  <MentionImage {mention} />
{/snippet}

{#snippet selectedGif()}
  <ComposerGif {gif} disabled={$isCommenting} onRemove={() => (gif = null)} />
{/snippet}

{#snippet badge()}
  <SpoilerSwitch
    disabled={$isCommenting}
    isChecked={isSpoiler}
    onclick={() => (isSpoiler = !isSpoiler)}
  />
{/snippet}

<Drawer
  onClose={handleClose}
  size="auto"
  title={m.dialog_title_comment()}
  classList="trakt-add-review-drawer"
  {badge}
>
  <Form
    onSubmit={handleSubmit}
    onCancel={handleClose}
    disabled={$isCommenting}
    isCancelDisabled={$isCommenting}
    isValid={isSubmittable}
    inlineActions
    confirmButtonFill="solid"
    confirmButtonText={isEditing
      ? m.button_text_edit_comment()
      : m.button_text_add_review()}
    confirmButtonLabel={isEditing
      ? m.button_label_edit_comment()
      : m.button_label_add_comment()}
  >
    <div class="trakt-review-properties">
      <FormRichTextArea
        placeholder={m.textarea_placeholder_comment()}
        onChange={(value) => (comment = value)}
        disabled={$isCommenting}
        autofocus
        value={comment}
        {actions}
        mentions={$mentions}
        {mentionImage}
        validation={gif
          ? undefined
          : {
              isValid: isReviewValid,
              errorText: m.translated_value_error_comment_invalid_content(),
            }}
        attachment={selectedGif}
      />

      {#if $error}
        <DismissibleError
          message={toTranslatedErrorComment($error)}
          onDismiss={() => error.next(null)}
        />
      {/if}
    </div>
  </Form>
</Drawer>

<style>
  :global(.trakt-add-review-drawer) {
    :global(.trakt-drawer-title-container) {
      flex-grow: 1;
      justify-content: space-between;
    }
  }

  .trakt-review-properties {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }
</style>
