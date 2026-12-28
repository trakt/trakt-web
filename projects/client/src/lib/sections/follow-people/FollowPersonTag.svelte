<script lang="ts">
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import PlusIcon from "$lib/components/icons/PlusIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import { usePersonFollow } from "./usePersonFollow";

  const { person, source }: { person: PersonSummary; source: string } =
    $props();

  const { isFollowed, setFollowed } = $derived(
    usePersonFollow({ person, source }),
  );
</script>

<button
  type="button"
  class="trakt-follow-person-tag"
  aria-pressed={$isFollowed}
  aria-label={$isFollowed
    ? m.button_label_unfollow_person({ name: person.name })
    : m.button_label_follow_person({ name: person.name })}
  onclick={() => setFollowed(!$isFollowed)}
>
  {#if $isFollowed}
    <CheckIcon />
  {:else}
    <PlusIcon />
  {/if}
  <span class="bold">
    {$isFollowed ? m.button_text_following() : m.button_text_follow()}
  </span>
</button>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-follow-person-tag {
    all: unset;

    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    gap: var(--gap-xs);

    height: var(--ni-28);
    padding: 0 var(--ni-12) 0 var(--ni-10);
    border-radius: var(--border-radius-pill);

    color: var(--color-text-primary);
    box-shadow: inset 0 0 0 var(--border-thickness-xxs) var(--color-border);

    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;

    transition: var(--transition-increment) ease-in-out;
    transition-property: background, transform;

    &::after {
      content: "";
      position: absolute;
      inset: calc(-1 * var(--ni-8)) 0;
    }

    span {
      font-size: var(--font-size-text-small);
    }

    :global(svg) {
      flex-shrink: 0;
      width: var(--ni-10);
      height: var(--ni-10);
    }

    &[aria-pressed="true"] :global(svg) {
      color: var(--color-text-emphasis);
    }

    @include for-mouse {
      &:hover {
        background: color-mix(in srgb, var(--purple-500) 18%, transparent);
      }

      &[aria-pressed="true"]:hover {
        background: color-mix(
          in srgb,
          var(--color-text-primary) 8%,
          transparent
        );
      }
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--color-text-emphasis);
      outline-offset: var(--ni-2);
    }

    &:active {
      transform: scale(0.97);
    }
  }
</style>
