<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType";
  import { useConfirm } from "$lib/features/confirmation/useConfirm";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useFollowUserRequest } from "$lib/sections/profile-banner/useFollowUserRequest.ts";

  const {
    slug,
    name,
    isFollower,
  }: { slug: string; name: string; isFollower: boolean } = $props();

  const {
    followStatus,
    isRequestingFollow,
    followUser,
    unfollowUser,
    cancelFollowRequest,
  } = $derived(useFollowUserRequest(slug));

  // Every button reserves the widest of the everyday labels, so the column
  // keeps its width when the list flips between followers and following.
  const SIZER_LABELS = [
    m.button_text_following,
    m.button_text_follow_back,
    m.button_text_follow,
  ];

  const { confirm } = useConfirm();
  const confirmUnfollow = $derived(
    confirm({
      type: ConfirmationType.UnfollowUser,
      username: name,
      onConfirm: unfollowUser,
    }),
  );

  const action = $derived.by(() => {
    switch ($followStatus) {
      case "following":
        return {
          text: m.button_text_following(),
          label: m.button_label_unfollow({ username: name }),
          onclick: confirmUnfollow,
          tone: "on",
        };
      case "pending":
        return {
          text: m.button_text_cancel_follow_request(),
          label: m.button_label_cancel_follow_request({ username: name }),
          onclick: cancelFollowRequest,
          tone: "off",
        };
      default:
        return {
          text: isFollower ? m.button_text_follow_back() : m.button_text_follow(),
          label: m.button_label_follow({ username: name }),
          onclick: followUser,
          tone: "off",
        };
    }
  });
</script>

<!-- Following is the "on" state, a purple outline washed in purple; follow,
     follow back and a pending request sit in a quiet grey outline. -->
<span class="trakt-social-follow-action" data-tone={action.tone}>
  <Button
    label={action.label}
    onclick={action.onclick}
    disabled={$isRequestingFollow}
    size="small"
    color="purple"
    style="outline"
    shape="pill"
    text="none"
  >
    <span class="follow-label">
      <span class="follow-label-text">{action.text}</span>
      {#each SIZER_LABELS as sizer, index (index)}
        <span class="follow-label-sizer" aria-hidden="true">{sizer()}</span>
      {/each}
    </span>
  </Button>
</span>

<style lang="scss">
  .trakt-social-follow-action {
    --button-height-custom: var(--ni-32);

    display: contents;

    &[data-tone="on"] {
      --outline-tint: 22%;
      --color-outline-stroke: color-mix(
        in oklch,
        var(--purple-400) var(--profile-tier-kicker-dark-share),
        var(--purple-600)
      );
    }

    // One cell, every label stacked in it; only the live one shows.
    // The app types every bare span as body text; take the button's own
    // type instead.
    .follow-label {
      display: inline-grid;
      justify-items: center;
    }

    .follow-label,
    .follow-label-text,
    .follow-label-sizer {
      font: inherit;
      letter-spacing: inherit;
      text-transform: inherit;
    }

    .follow-label-text,
    .follow-label-sizer {
      grid-area: 1 / 1;
    }

    .follow-label-sizer {
      visibility: hidden;
    }

    &[data-tone="off"] {
      --color-outline-stroke: color-mix(
        in srgb,
        var(--color-foreground) 22%,
        transparent
      );
    }
  }
</style>
