<script lang="ts">
  import DrawerSearchInput from "$lib/components/drawer/DrawerSearchInput.svelte";
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName.ts";
  import { MAX_WATCH_WITH_FRIENDS } from "./MAX_WATCH_WITH_FRIENDS.ts";
  import type { WatchWithPickerProps } from "./WatchWithPickerProps.ts";

  const { friends, selectedIds, isLoading, onToggle }: WatchWithPickerProps =
    $props();

  const SKELETON_COUNT = 6;
  const SEARCH_THRESHOLD = 8;

  let query = $state("");

  const isSearchable = $derived(friends.length > SEARCH_THRESHOLD);
  const term = $derived(query.trim().toLocaleLowerCase());
  const shown = $derived(
    friends.filter(({ name, username }) =>
      `${name.full} ${username}`.toLocaleLowerCase().includes(term),
    ),
  );
  const isFull = $derived(selectedIds.length >= MAX_WATCH_WITH_FRIENDS);
</script>

<div class="trakt-watch-with-picker">
  {#if isLoading}
    <ul class="picker-list" aria-hidden="true">
      {#each { length: SKELETON_COUNT }, index (index)}
        <li>
          <div class="picker-row">
            <Skeleton width="var(--ni-44)" height="var(--ni-44)" radius="50%" />
            <span class="picker-name">
              <Skeleton width="45%" height="var(--ni-16)" />
            </span>
            <Skeleton width="var(--ni-24)" height="var(--ni-24)" radius="50%" />
          </div>
        </li>
      {/each}
    </ul>
  {:else}
    {#if isSearchable}
      <DrawerSearchInput
        bind:value={query}
        label={m.input_label_watch_with_search()}
        placeholder={m.input_label_watch_with_search()}
      />
    {/if}

    {#if shown.length === 0}
      <p class="secondary picker-no-matches" role="status">
        {m.text_watch_with_no_matches()}
      </p>
    {:else}
      <ul class="picker-list" aria-label={m.label_watch_with_friends()}>
        {#each shown as friend (friend.id)}
          {@const isSelected = selectedIds.includes(friend.id)}
          <li>
            <button
              type="button"
              class="picker-row"
              aria-pressed={isSelected}
              disabled={isFull && !isSelected}
              onclick={() => onToggle(friend)}
            >
              <UserAvatar user={friend} linked={false} />
              <span
                class="picker-name bold ellipsis"
                data-hj-suppress
                data-sentry-mask
              >
                {toDisplayableName(friend)}
              </span>
              <span class="picker-mark" aria-hidden="true">
                {#if isSelected}
                  <CheckIcon />
                {/if}
              </span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-watch-with-picker {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    .picker-list {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .picker-list li + li {
      border-block-start: var(--border-thickness-xxs) solid var(--color-border);
    }

    .picker-row {
      all: unset;

      display: flex;
      align-items: center;
      gap: var(--gap-s);

      width: 100%;
      height: var(--ni-64);
      padding-inline: var(--ni-4);
      box-sizing: border-box;
    }

    button.picker-row {
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;

      &:disabled {
        cursor: default;
        opacity: 0.4;
      }

      &:focus-visible {
        border-radius: var(--border-radius-s);
        outline: var(--border-thickness-xs) solid var(--purple-300);
        outline-offset: calc(-1 * var(--border-thickness-xs));
      }
    }

    .picker-name {
      flex: 1;
      min-width: 0;
    }

    .picker-mark {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;

      width: var(--ni-24);
      height: var(--ni-24);
      box-sizing: border-box;

      border: var(--border-thickness-xs) solid var(--color-border);
      border-radius: 50%;

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
      }
    }

    button[aria-pressed="true"] .picker-mark {
      border-color: var(--color-background-purple);
      background-color: var(--color-background-purple);
      color: var(--color-foreground-purple);
    }

    @include for-desktop {
      > :global(.trakt-drawer-search-input) {
        width: 100%;
        max-width: var(--ni-320);
      }

      .picker-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(var(--ni-200), 1fr));
        gap: var(--gap-m);
      }

      .picker-list li + li {
        border-block-start: none;
      }

      .picker-row {
        position: relative;
        flex-direction: column;
        justify-content: center;
        gap: var(--gap-m);

        height: var(--ni-200);
        padding: var(--ni-16);

        border-radius: var(--border-radius-l);
        background-color: var(--color-card-background);
        box-shadow: var(--shadow-base);

        :global(.trakt-user-avatar) {
          width: var(--ni-88);
          height: var(--ni-88);
        }
      }

      button.picker-row {
        transition: background-color var(--transition-increment) ease-in-out;

        &:not(:disabled):hover,
        &[aria-pressed="true"] {
          background-color: color-mix(
            in srgb,
            var(--color-background-purple) 14%,
            var(--color-card-background)
          );
        }
      }

      .picker-name {
        flex: none;
        max-width: 100%;
        text-align: center;
      }

      .picker-mark {
        position: absolute;
        inset-block-start: var(--ni-12);
        inset-inline-end: var(--ni-12);
      }
    }

    .picker-no-matches {
      padding-block: var(--ni-24);
      text-align: center;
    }
  }
</style>
