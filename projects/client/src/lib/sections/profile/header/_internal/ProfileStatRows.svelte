<script lang="ts">
  import ProfileStatAvatars from "./ProfileStatAvatars.svelte";
  import type { ProfileStatRow } from "./ProfileStatRow.ts";

  const SKELETON_WIDTHS = ["var(--ni-96)", "var(--ni-80)", "var(--ni-88)"];

  const {
    rows,
    isLoading,
  }: { rows: ReadonlyArray<ProfileStatRow>; isLoading: boolean } = $props();
</script>

<!-- Label first in its own column, so the words line up and the values
     follow them, whatever their width. -->
<div class="trakt-profile-stat-rows" aria-busy={isLoading}>
  {#if isLoading}
    {#each SKELETON_WIDTHS as width, index (index)}
      <span class="stat-row-skeleton" style:--skeleton-width={width}></span>
    {/each}
  {:else}
    {#each rows as row (row.key)}
      <span class="stat-row-label">{row.label}</span>
      <span class="stat-row-value" data-tone={row.tone}>{row.value}</span>
      <span class="stat-row-extra">
        {#if row.avatars?.length}
          <ProfileStatAvatars avatars={row.avatars} />
        {/if}
      </span>
    {/each}
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-profile-stat-rows {
    --row-height: var(--ni-16);
    --font-size-stat-row: calc(var(--ni-12) + var(--ni-1));
    --dark-share: var(--profile-tier-kicker-dark-share);

    display: grid;
    grid-template-columns: max-content max-content auto;
    grid-auto-rows: var(--row-height);
    align-items: center;
    column-gap: var(--ni-10);
    row-gap: calc(var(--ni-8) + var(--ni-1));

    @include for-tablet-sm-and-below {
      row-gap: calc(var(--ni-6) + var(--ni-1));
    }
  }

  .stat-row-value,
  .stat-row-label {
    font-size: var(--font-size-stat-row);
    line-height: var(--row-height);
    white-space: nowrap;
  }

  .stat-row-value {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--color-text-primary);

    &[data-tone="gain"] {
      color: color-mix(
        in oklch,
        var(--green-400) var(--dark-share),
        var(--green-700)
      );
    }

    &[data-tone="tier"] {
      color: var(--tier-kicker, var(--color-text-primary));
    }
  }

  .stat-row-label {
    font-size: var(--font-size-stat-row);
    line-height: var(--row-height);
    white-space: nowrap;
  }

  .stat-row-value {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--color-text-primary);

    &[data-tone="gain"] {
      color: color-mix(
        in oklch,
        var(--green-400) var(--dark-share),
        var(--green-700)
      );
    }

    &[data-tone="tier"] {
      color: var(--tier-kicker, var(--color-text-primary));
    }

    &[data-tone="first"] {
      color: color-mix(
        in oklch,
        var(--yellow-400) var(--dark-share),
        var(--yellow-800)
      );
    }

    &[data-tone="second"] {
      color: color-mix(
        in oklch,
        var(--shade-200) var(--dark-share),
        var(--shade-600)
      );
    }

    &[data-tone="third"] {
      color: color-mix(
        in oklch,
        var(--orange-400) var(--dark-share),
        var(--orange-700)
      );
    }
  }

  .stat-row-label {
    color: var(--color-text-secondary);

    // The labels read "episodes" after a number elsewhere; leading the row
    // they start with a capital.
    &::first-letter {
      text-transform: uppercase;
    }
  }

  .stat-row-extra {
    display: flex;
    align-items: center;
    min-inline-size: 0;
  }

  .stat-row-skeleton {
    grid-column: 1 / -1;
    display: block;

    inline-size: var(--skeleton-width);
    block-size: var(--ni-12);
    margin-block: var(--ni-2);

    border-radius: var(--border-radius-s);
    background: color-mix(in srgb, var(--color-foreground) 8%, transparent);
  }
</style>
