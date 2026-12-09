<script lang="ts">
  import NotesIcon from "$lib/components/icons/NotesIcon.svelte";

  const { note }: { note: string } = $props();
</script>

<p class="history-row-note secondary ellipsis">
  <NotesIcon />
  <em>{note}</em>
</p>

<style>
  .history-row-note {
    display: flex;
    align-items: center;
    gap: var(--ni-6);
    min-width: 0;

    font-size: var(--row-line-size, var(--font-size-text-small));

    :global(svg) {
      width: calc(13 * var(--ni-1));
      height: calc(13 * var(--ni-1));
      flex-shrink: 0;
    }

    em {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
