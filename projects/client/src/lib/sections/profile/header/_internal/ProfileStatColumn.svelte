<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import type { ProfileStatColumnProps } from "./ProfileStatColumnProps.ts";

  const { title, href, children }: ProfileStatColumnProps = $props();
</script>

<div class="trakt-profile-stat-column">
  <div class="stat-column-title">
    <Link {href} noscroll replacestate color="inherit">
      <span class="stat-column-title-label">
        <span class="stat-column-title-text label">{title}</span>
        <span class="stat-column-title-caret" aria-hidden="true">
          <CaretRightIcon />
        </span>
      </span>
    </Link>
  </div>
  <div class="stat-column-body">
    {@render children()}
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-profile-stat-column {
    display: flex;
    flex-direction: column;
    gap: var(--ni-14);

    min-inline-size: 0;

    @include for-tablet-sm-and-below {
      gap: var(--ni-10);
    }
  }

  .stat-column-title {
    align-self: flex-start;

    color: var(--color-text-primary);

    :global(.trakt-link) {
      text-decoration: none;
    }
  }

  // The summary header's section label, lit like its Activity pill: bare at
  // rest, a pill of wash on hover. The padding is handed back as negative
  // margin, so the words stay flush with the rows and the wash bleeds out.
  .stat-column-title-label {
    display: inline-flex;
    align-items: center;
    gap: var(--gap-s);

    padding: var(--ni-4) var(--ni-12);
    margin: calc(-1 * var(--ni-4)) calc(-1 * var(--ni-12));
    border-radius: var(--border-radius-pill);

    transition:
      transform var(--transition-increment) ease-out,
      background-color var(--transition-increment) ease-in-out;

    &:active {
      transform: scale(0.97);
    }

    @include for-mouse {
      &:hover {
        background-color: color-mix(
          in srgb,
          var(--color-foreground) 10%,
          transparent
        );

        .stat-column-title-caret {
          opacity: 0.9;
        }
      }
    }
  }

  .stat-column-title-text {
    white-space: nowrap;
  }

  .stat-column-title-caret {
    display: inline-flex;

    opacity: 0.55;
    transition: opacity var(--transition-increment) ease-out;

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }

  .stat-column-body {
    display: grid;
  }
</style>
