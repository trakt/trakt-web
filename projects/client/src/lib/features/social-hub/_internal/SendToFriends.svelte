<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import SendIcon from "$lib/components/icons/SendIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { iffy } from "$lib/utils/function/iffy";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import { useSendShares } from "../useSendShares";
  import { useShareFriends } from "../useShareFriends";
  import FriendPicker from "./FriendPicker.svelte";
  import { MAX_FRIENDS_PER_SEND } from "./MAX_FRIENDS_PER_SEND";
  import type { SendToFriendsProps } from "./SendToFriendsProps";
  import { toSendButtonLabel } from "./toSendButtonLabel";
  import { useSeenBy } from "./useSeenBy";

  const {
    path,
    source,
    friendIds = [],
    onClose,
  }: SendToFriendsProps = $props();

  const { friends, isLoading, isError, retry } = useShareFriends();
  const seenIds = useSeenBy(fromRune(() => path));
  const { sendShares, isSending } = useSendShares();

  let selectedIds = $state<ReadonlyArray<number>>(iffy(() => friendIds));

  const candidates = $derived($friends.map(({ user }) => user));
  const selected = $derived(
    candidates.filter(({ id }) => selectedIds.includes(id)),
  );
  const isAtMax = $derived(selected.length >= MAX_FRIENDS_PER_SEND);
  const hasPicker = $derived($isLoading || candidates.length > 0);

  const toggle = (friend: UserProfile) => {
    selectedIds = selectedIds.includes(friend.id)
      ? selectedIds.filter((id) => id !== friend.id)
      : [...selectedIds, friend.id];
  };

  const send = async () => {
    const isSent = await sendShares({
      url: path,
      source,
      friends: selected,
    });
    if (isSent) onClose();
  };
</script>

<section class="trakt-send-to-friends">
  {#if hasPicker}
    <p class="secondary">
      {#if !$isLoading}
        {m.text_send_to_friends_selected({
          count: selected.length,
          total: candidates.length,
        })}
      {/if}
    </p>
  {/if}

  {#if $isError}
    <div class="friends-error" role="alert">
      <p class="secondary">{m.header_share_friends_error()}</p>
      <Button
        label={m.button_label_retry()}
        color="purple"
        style="outline"
        size="small"
        onclick={retry}
      >
        {m.button_text_retry()}
      </Button>
    </div>
  {:else}
    <FriendPicker
      friends={candidates}
      isLoading={$isLoading}
      {selectedIds}
      seenIds={$seenIds ?? new Set()}
      isDisabled={$isSending}
      {isAtMax}
      onToggle={toggle}
    />
  {/if}

  {#if isAtMax}
    <p class="secondary small">
      {m.text_send_to_friends_max({ limit: MAX_FRIENDS_PER_SEND })}
    </p>
  {/if}

  {#if hasPicker}
    <Button
      label={toSendButtonLabel(selected)}
      color="purple"
      style="outline"
      disabled={selected.length === 0 || $isSending}
      onclick={send}
    >
      {toSendButtonLabel(selected)}
      {#snippet icon()}
        <SendIcon />
      {/snippet}
    </Button>
  {/if}
</section>

<style>
  .trakt-send-to-friends {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    .friends-error {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-s);
    }
  }
</style>
