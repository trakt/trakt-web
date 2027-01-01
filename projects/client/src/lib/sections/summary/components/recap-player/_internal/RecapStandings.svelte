<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { RecapStanding } from "$lib/requests/models/RecapStanding.ts";
  import RecapStillThumb from "./RecapStillThumb.svelte";

  const { standings, isEarlier = false }: {
    standings: ReadonlyArray<RecapStanding>;
    isEarlier?: boolean;
  } = $props();
</script>

{#if standings.length > 0}
  <section class="trakt-recap-standings">
    {#if isEarlier}
      <h4>{m.text_recap_at_the_finale()}</h4>
    {:else}
      <h3>{m.header_recap_where_things_stand()}</h3>
    {/if}
    <ul>
      {#each standings as { key, about, text, still, portraits } (key)}
        <li>
          {#if still}
            <RecapStillThumb {still} isFace />
          {:else}
            <span class="standing-headshot" aria-hidden="true">
              {#if portraits[0]}<CrossOriginImage src={portraits[0]} alt="" />{/if}
            </span>
          {/if}
          <p class="standing-copy" dir="auto">
            {#if about}<span class="bold">{about}</span>{/if}
            <span class="secondary">{text}</span>
          </p>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .trakt-recap-standings {
    ul {
      display: flex;
      flex-direction: column;
      gap: var(--gap-m);
      margin: var(--gap-s) 0 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: flex;
      align-items: center;
      gap: var(--gap-s);
    }

    .standing-copy {
      flex: 1;
      min-width: 0;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    .standing-headshot {
      flex-shrink: 0;
      width: var(--ni-56);
      height: var(--ni-56);
      overflow: hidden;
      border-radius: 50%;
      background: var(--color-card-background);

      :global(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
  }
</style>
