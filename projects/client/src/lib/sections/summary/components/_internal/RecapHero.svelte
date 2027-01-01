<script lang="ts">
  import ClockIcon from "$lib/components/icons/ClockIcon.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import type { Snippet } from "svelte";

  const {
    image,
    heading,
    label,
    note,
    duration,
    action,
  }: {
    image: HttpsUrl;
    heading: string;
    label: string | undefined;
    note?: string;
    duration: string | undefined;
    action?: Snippet;
  } = $props();
</script>

<header class="trakt-recap-hero">
  <div
    class="hero-backdrop"
    aria-hidden="true"
    style:--recap-hero-image="url({JSON.stringify(image)})"
  >
    <CrossOriginImage src={image} alt="" />
  </div>

  <div class="hero-copy">
    <div class="hero-chips">
      {#if label}
        <span class="hero-chip bold">{label}</span>
      {:else}
        <span class="hero-chip">
          <Skeleton width="var(--ni-72)" height="var(--ni-10)" />
        </span>
      {/if}

      {#if duration}
        <span class="hero-chip secondary">
          <ClockIcon />
          {duration}
        </span>
      {:else}
        <span class="hero-chip">
          <Skeleton width="var(--ni-40)" height="var(--ni-10)" />
        </span>
      {/if}

      {#if note}
        <span class="hero-chip secondary">{note}</span>
      {/if}
    </div>

    <div class="hero-heading">
      <h2 class="hero-title">{heading}</h2>
      {@render action?.()}
    </div>
  </div>
</header>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-recap-hero {
    --recap-hero-height: var(--ni-180);

    position: relative;

    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    flex-shrink: 0;

    box-sizing: border-box;
    min-height: var(--recap-hero-height);
    margin-top: calc(
      var(--drawer-padding) -
        (var(--drawer-header-overlay-height) + var(--gap-xs))
    );
    padding: var(--gap-m);
    border-radius: var(--border-radius-xl);
    overflow: hidden;

    @include for-mobile {
      --recap-hero-height: var(--ni-220);
    }

    .hero-backdrop {
      position: absolute;
      inset: 0;

      overflow: hidden;
      background: var(--recap-hero-image) 50% 30% / cover var(--shade-940);
      &::before {
        content: "";
        position: absolute;
        inset: calc(-1 * var(--ni-32));

        background: inherit;
        filter: blur(var(--ni-28)) saturate(1.3) brightness(0.55);
      }

      :global(img) {
        position: relative;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 30%;
        mask-image: linear-gradient(180deg, black 35%, transparent 85%);
      }

      &::after {
        content: "";
        position: absolute;
        inset: 0;

        background: linear-gradient(
          180deg,
          transparent 80%,
          color-mix(in srgb, var(--shade-940) 15%, transparent) 100%
        );
      }
    }

    .hero-copy {
      position: relative;
      z-index: 1;
      color: var(--shade-10);

      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
    }

    .hero-chips {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ni-8);
    }

    .hero-chip {
      display: inline-flex;
      align-items: center;
      gap: var(--gap-xxs);

      height: var(--ni-24);
      padding-inline: var(--ni-10);

      border-radius: var(--border-radius-pill);
      background: color-mix(in srgb, var(--shade-940) 72%, transparent);
      color: var(--shade-10);

      font-size: var(--font-size-text-small);

      &.secondary {
        color: var(--shade-300);
      }

      :global(svg) {
        width: var(--ni-12);
        height: var(--ni-12);
      }
    }

    .hero-heading {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--gap-xs) var(--gap-m);
    }

    .hero-title {
      flex: 1 1 min(100%, 6em);
      min-width: 0;
      overflow-wrap: anywhere;
      color: var(--shade-10);
      font-size: var(--ni-24);
      line-height: 1.15;

      @include for-mobile {
        font-size: calc(var(--ni-24) + var(--ni-2));
      }
    }
  }
</style>
