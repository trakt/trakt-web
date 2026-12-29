<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareTitle } from "$lib/requests/models/ShareTitle";
  import SharedPoster from "./SharedPoster.svelte";

  const { titles }: { titles: ReadonlyArray<ShareTitle> } = $props();

  const MAX_POSTERS = 3;
</script>

<section class="trakt-new-for-you">
  <h3>{m.header_share_new_for_you()}</h3>
  <ul>
    {#each titles.slice(0, MAX_POSTERS) as title (title.key)}
      <li><SharedPoster {title} /></li>
    {/each}
  </ul>
</section>

<style>
  .trakt-new-for-you {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
    padding-block: var(--gap-xs) var(--gap-s);

    ul {
      all: unset;

      display: grid;
      grid-template-columns: repeat(3, minmax(0, 11rem));
      gap: var(--gap-s);
    }

    li {
      list-style: none;
      min-width: 0;
    }
  }
</style>
