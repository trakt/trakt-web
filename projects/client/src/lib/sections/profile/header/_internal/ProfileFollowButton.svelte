<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import FollowIcon from "$lib/components/icons/FollowIcon.svelte";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType";
  import { useConfirm } from "$lib/features/confirmation/useConfirm";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useFollowUserRequest } from "$lib/sections/profile-banner/useFollowUserRequest.ts";

  const { slug, name }: { slug: string; name: string } = $props();

  const {
    followStatus,
    isRequestingFollow,
    followUser,
    unfollowUser,
    cancelFollowRequest,
  } = $derived(useFollowUserRequest(slug));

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
          label: m.button_label_unfollow({ username: name }),
          onclick: confirmUnfollow,
          state: "followed" as const,
          variant: "primary" as const,
        };
      case "pending":
        return {
          label: m.button_label_cancel_follow_request({ username: name }),
          onclick: cancelFollowRequest,
          state: "followed" as const,
          variant: "secondary" as const,
        };
      default:
        return {
          label: m.button_label_follow({ username: name }),
          onclick: followUser,
          state: "unfollowed" as const,
          variant: "secondary" as const,
        };
    }
  });
</script>

<ActionButton
  label={action.label}
  onclick={action.onclick}
  disabled={$isRequestingFollow}
  style="ghost"
  color="purple"
  variant={action.variant}
>
  <FollowIcon state={action.state} />
</ActionButton>
