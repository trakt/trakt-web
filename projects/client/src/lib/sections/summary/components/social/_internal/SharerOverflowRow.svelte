<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";

  const { count }: { count: number } = $props();
</script>

<!-- The sharers the feed does not name, as one more person row. -->
<li class="trakt-sharer-overflow-row">
  <span class="overflow-count bold" aria-hidden="true">+{count}</span>
  <span class="overflow-text">
    {count === 1
      ? m.text_shared_with_you_others_one({ count })
      : m.text_shared_with_you_others({ count })}
  </span>
</li>

<style>
  .trakt-sharer-overflow-row {
    grid-column: 1 / -1;

    display: grid;
    grid-template-columns: subgrid;
    align-items: center;
    column-gap: var(--gap-m);

    padding: var(--ni-10) var(--ni-12);
  }

  .overflow-count {
    display: grid;
    place-items: center;

    width: var(--ni-44);
    height: var(--ni-44);
    border-radius: 50%;

    font-size: var(--font-size-person-meta);
    color: var(--color-text-secondary);
    background-color: color-mix(
      in srgb,
      var(--color-foreground) 6%,
      transparent
    );
  }

  .overflow-text {
    grid-column: 2 / -1;

    font-size: var(--font-size-person-meta);
    color: var(--color-text-secondary);
  }
</style>
