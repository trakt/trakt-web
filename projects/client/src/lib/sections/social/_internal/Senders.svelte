<script lang="ts">
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toSenderNames } from "./toSenderNames";

  const { senders }: { senders: ReadonlyArray<UserProfile> } = $props();

  const MAX_AVATARS = 3;
</script>

{#if senders.length > 0}
  <div
    class="trakt-senders"
    title={senders.map(toDisplayableName).join(", ")}
    data-hj-suppress
    data-sentry-mask
  >
    <div class="sender-avatars" aria-hidden="true">
      {#each senders.slice(0, MAX_AVATARS) as sender (sender.id)}
        <UserAvatar user={sender} size="tiny" linked={false} />
      {/each}
    </div>
    <p class="small secondary ellipsis">{toSenderNames(senders)}</p>
  </div>
{/if}

<style>
  .trakt-senders {
    display: flex;
    align-items: center;
    gap: var(--ni-6);
    min-width: 0;

    .sender-avatars {
      display: flex;
      flex-shrink: 0;

      :global(.trakt-user-avatar + .trakt-user-avatar) {
        margin-inline-start: calc(-1 * var(--ni-4));
      }
    }

    p {
      min-width: 0;
    }
  }
</style>
