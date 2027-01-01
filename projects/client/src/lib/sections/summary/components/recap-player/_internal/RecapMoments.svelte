<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { RecapMomentsProps } from "./RecapMomentsProps.ts";
  import RecapStillThumb from "./RecapStillThumb.svelte";

  const { moments, isEarlier = false, onPlay }: RecapMomentsProps =
    $props();
</script>

<section class="trakt-recap-moments">
  <svelte:element this={isEarlier ? "h4" : "h3"}>
    {m.header_recap_what_happened()}
  </svelte:element>
  <ul>
    {#each moments as { key, text, episode, still } (key)}
      <li>
        <button
          type="button"
          aria-label={m.button_label_recap_play_from({ text })}
          onclick={() => onPlay(key)}
        >
          {#if still}
            <RecapStillThumb {still} />
          {/if}
          <span class="moment-copy">
            {#if episode}
              <span class="small secondary" dir="auto">
                {m.text_recap_episode({ number: episode.number })} · {episode.title}
              </span>
            {/if}
            <span dir="auto">{text}</span>
          </span>
        </button>
      </li>
    {/each}
  </ul>
</section>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-recap-moments {
    ul {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
      margin: var(--gap-xs) 0 0;
      padding: 0;
      list-style: none;
    }

    button {
      appearance: none;
      display: flex;
      align-items: flex-start;
      gap: var(--gap-s);
      width: 100%;
      padding: var(--ni-8) 0;
      border: 0;
      border-radius: var(--border-radius-m);
      background: none;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: transform var(--transition-increment) ease-out;

      &:active {
        transform: scale(0.98);
      }

      &:focus-visible {
        outline: var(--border-thickness-xs) solid currentColor;
        outline-offset: var(--ni-2);
      }

      @include for-mouse {
        &:hover .moment-copy {
          color: var(--color-text-emphasis);
        }
      }
    }

    .moment-copy {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--ni-2);
      min-width: 0;
      overflow-wrap: anywhere;
      line-height: 1.4;
    }
  }
</style>
