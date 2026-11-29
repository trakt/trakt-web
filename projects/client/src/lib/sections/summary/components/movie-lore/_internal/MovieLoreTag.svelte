<script lang="ts">
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
</script>

<span class="trakt-movie-lore-tag">
  <StemTag text={m.tag_text_movie_lore_must_watch()} />
</span>

<style lang="scss">
  .trakt-movie-lore-tag {
    display: inline-flex;
    min-width: 0;
    --color-background-stem-tag: var(--purple-500);
  }
</style>
