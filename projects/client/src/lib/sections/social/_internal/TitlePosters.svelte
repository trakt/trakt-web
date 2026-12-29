<script lang="ts">
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import SendIcon from "$lib/components/icons/SendIcon.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { TitlePostersProps } from "./TitlePostersProps";

  const {
    titles,
    columns,
    isLoading,
    busyKey,
    toLabel,
    onPick,
  }: TitlePostersProps = $props();
</script>

{#if isLoading}
  <div
    class="trakt-title-posters"
    style:--title-columns={columns}
    aria-hidden="true"
  >
    {#each { length: columns }, index (index)}
      <div class="title-option">
        <div class="title-poster"><Skeleton width="100%" height="100%" /></div>
        <Skeleton width="70%" height="var(--ni-16)" />
      </div>
    {/each}
  </div>
{:else}
  <ul class="trakt-title-posters" style:--title-columns={columns}>
    {#each titles as title (title.key)}
      <li>
        <button
          type="button"
          class="title-option"
          aria-label={toLabel(title)}
          aria-busy={busyKey === title.key}
          disabled={busyKey != null}
          onclick={() => onPick(title)}
        >
          <span class="title-poster">
            <CrossOriginImage src={title.poster} alt="" />
            <span class="title-send">
              {#if busyKey === title.key}
                <LoadingIndicator />
              {:else}
                <SendIcon />
              {/if}
            </span>
          </span>
          <span class="title-name small bold ellipsis">{title.title}</span>
        </button>
      </li>
    {/each}
  </ul>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-title-posters {
    all: unset;

    display: grid;
    grid-template-columns: repeat(var(--title-columns), minmax(0, 1fr));
    gap: var(--gap-s);

    width: 100%;

    li {
      list-style: none;
      min-width: 0;
    }

    .title-option {
      all: unset;

      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);

      width: 100%;
      min-width: 0;

      -webkit-tap-highlight-color: transparent;

      &:is(button) {
        cursor: pointer;
      }

      &:disabled {
        cursor: default;
      }

      &:disabled:not([aria-busy="true"]) .title-poster {
        opacity: 0.4;
      }

      &:focus-visible .title-poster {
        outline: var(--border-thickness-xs) solid var(--purple-300);
        outline-offset: var(--ni-2);
      }

      &:active:not(:disabled) .title-poster {
        transform: scale(0.97);
      }

      @include for-mouse {
        &:hover:not(:disabled) .title-send {
          background-color: var(--color-background-purple);
          color: var(--color-foreground-purple);
        }
      }
    }

    .title-poster {
      position: relative;
      display: block;

      aspect-ratio: 2 / 3;
      overflow: hidden;

      border-radius: var(--border-radius-m);
      background-color: var(--color-card-background);
      box-shadow: var(--shadow-base);

      transition:
        opacity var(--transition-increment) ease-in-out,
        transform var(--transition-increment) ease-in-out;

      :global(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .title-name {
      display: block;
    }

    .title-send {
      position: absolute;
      inset-block-end: var(--ni-8);
      inset-inline-end: var(--ni-8);

      display: flex;
      align-items: center;
      justify-content: center;

      width: var(--ni-32);
      height: var(--ni-32);
      border-radius: 50%;

      background-color: color-mix(in srgb, var(--shade-940) 82%, transparent);
      color: var(--shade-10);

      transition: background-color var(--transition-increment) ease-in-out;

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .title-poster,
      .title-send {
        transition: none;
      }

      .title-option:active .title-poster {
        transform: none;
      }
    }
  }
</style>
