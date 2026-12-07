<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";

  type FriendPickerProps = {
    friends: ReadonlyArray<UserProfile>;
    selectedIds: ReadonlyArray<number>;
    isLoading: boolean;
    isDisabled: boolean;
    isAtMax: boolean;
    onToggle: (friend: UserProfile) => void;
  };

  const {
    friends,
    selectedIds,
    isLoading,
    isDisabled,
    isAtMax,
    onToggle,
  }: FriendPickerProps = $props();

  const SKELETON_COUNT = 6;
</script>

{#if isLoading}
  <div class="trakt-friend-picker" aria-hidden="true">
    {#each { length: SKELETON_COUNT }, index (index)}
      <div class="friend-option">
        <Skeleton width="var(--ni-44)" height="var(--ni-44)" radius="50%" />
        <Skeleton width="var(--ni-40)" height="var(--ni-12)" />
      </div>
    {/each}
  </div>
{:else if friends.length === 0}
  <p class="secondary">{m.text_send_to_friends_none()}</p>
{:else}
  <ul class="trakt-friend-picker">
    {#each friends as friend (friend.id)}
      {@const isSelected = selectedIds.includes(friend.id)}
      <li>
        <button
          class="friend-option"
          class:is-selected={isSelected}
          aria-pressed={isSelected}
          disabled={isDisabled || (isAtMax && !isSelected)}
          onclick={() => onToggle(friend)}
        >
          <span class="friend-avatar">
            <UserAvatar user={friend} linked={false} />
            {#if isSelected}
              <span class="friend-check"><CheckIcon /></span>
            {/if}
          </span>
          <span class="friend-name small ellipsis">
            {toDisplayableName(friend)}
          </span>
        </button>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .trakt-friend-picker {
    all: unset;

    display: flex;
    gap: var(--gap-s);

    overflow-x: auto;
    scrollbar-width: none;

    margin-inline: calc(-1 * var(--drawer-padding, 0rem));
    padding-block: var(--ni-4);
    padding-inline: var(--drawer-padding, 0rem);
    min-height: var(--ni-80);
    box-sizing: border-box;

    @media (hover: hover) {
      mask-image: linear-gradient(
        to right,
        black calc(100% - var(--ni-48)),
        transparent
      );

      &:dir(rtl) {
        mask-image: linear-gradient(
          to left,
          black calc(100% - var(--ni-48)),
          transparent
        );
      }
    }

    li {
      list-style: none;
    }
  }

  .friend-option {
    all: unset;

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--gap-micro);

    width: var(--ni-64);
    flex-shrink: 0;

    cursor: pointer;

    &:disabled {
      cursor: default;
      opacity: 0.4;
    }

    &:focus-visible .friend-avatar {
      box-shadow: var(--shadow-floating);
    }

    .friend-avatar {
      position: relative;
      display: flex;
      border-radius: 50%;
      transition: box-shadow var(--transition-increment) ease-in-out;
    }

    .friend-check {
      position: absolute;
      inset-inline-end: calc(-1 * var(--ni-2));
      inset-block-end: calc(-1 * var(--ni-2));

      display: flex;
      align-items: center;
      justify-content: center;

      width: var(--ni-18);
      height: var(--ni-18);
      border-radius: 50%;

      background-color: var(--color-background-purple);
      color: var(--color-foreground-purple);

      :global(svg) {
        width: var(--ni-12);
        height: var(--ni-12);
      }
    }

    .friend-name {
      display: block;
      min-width: 0;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--color-text-secondary);
    }

    &.is-selected {
      .friend-avatar {
        box-shadow: 0 0 0 var(--ni-2) var(--color-background-purple);
      }

      .friend-name {
        color: var(--color-text-primary);
      }
    }
  }
</style>
