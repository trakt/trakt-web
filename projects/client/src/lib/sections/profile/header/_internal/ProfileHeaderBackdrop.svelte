<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";

  const {
    coverUrl,
    hasBloom,
  }: {
    coverUrl: string | null | undefined;
    hasBloom: boolean;
  } = $props();
</script>

<div class="trakt-profile-header-backdrop" aria-hidden="true">
  <div class="backdrop-surface">
    <div class="backdrop-art">
      {#if coverUrl}
        <span class="backdrop-photo">
          <CrossOriginImage src={coverUrl} alt="" loading="eager" />
        </span>
      {/if}
      <span class="backdrop-wash"></span>
      <span class="backdrop-scrim"></span>
      {#if hasBloom}
        <span class="backdrop-bloom"></span>
      {/if}
    </div>
  </div>
  <span class="backdrop-stroke"></span>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-profile-header-backdrop {
    --backdrop-radius: var(--ni-28);
    --backdrop-art-height: 72%;
    --backdrop-art-fade-start: 35%;

    position: absolute;
    inset: 0 0 calc(-1 * var(--ni-148));
    z-index: -1;

    border-radius: var(--backdrop-radius);
    pointer-events: none;

    @include for-tablet-sm-and-below {
      --backdrop-radius: var(--ni-24);
      --backdrop-art-height: 58%;
      --backdrop-art-fade-start: 40%;
    }
  }

  .backdrop-surface {
    position: absolute;
    inset: 0;

    border-radius: inherit;
    overflow: hidden;

    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--color-foreground) 3.5%, transparent) 0%,
      color-mix(in srgb, var(--color-foreground) 1.2%, transparent) 45%,
      transparent 85%
    );
  }

  .backdrop-art {
    position: absolute;
    inset: 0 0 auto;
    height: var(--backdrop-art-height);

    mask: linear-gradient(
      180deg,
      #000 0%,
      #000 var(--backdrop-art-fade-start),
      transparent 100%
    );

  }

  .backdrop-photo {
    position: absolute;
    inset: 0;
    opacity: 0.6;

    :global(img) {
      position: absolute;
      inset: 0;

      width: 100%;
      height: 100%;

      object-fit: cover;
      object-position: center 40%;
      filter: var(--profile-header-fanart-filter);
    }
  }

  .backdrop-wash,
  .backdrop-scrim,
  .backdrop-bloom {
    position: absolute;
  }

  .backdrop-wash {
    inset: 0;
    background: color-mix(in srgb, var(--color-background) 50%, transparent);
  }

  // Legibility scrim, always on so text clears 4.5:1 whatever the cover is:
  // densest behind the identity block, lighter across the middle.
  .backdrop-scrim {
    --scrim-direction: 90deg;

    inset: 0;
    background: linear-gradient(
      var(--scrim-direction),
      color-mix(in srgb, var(--color-background) 82%, transparent) 0%,
      color-mix(in srgb, var(--color-background) 50%, transparent) 38%,
      color-mix(in srgb, var(--color-background) 36%, transparent) 62%,
      color-mix(in srgb, var(--color-background) 72%, transparent) 100%
    );

    &:dir(rtl) {
      --scrim-direction: 270deg;
    }

    @include for-tablet-sm-and-below {
      background: linear-gradient(
        180deg,
        color-mix(in srgb, var(--color-background) 25%, transparent) 0%,
        color-mix(in srgb, var(--color-background) 55%, transparent) 60%,
        color-mix(in srgb, var(--color-background) 80%, transparent) 100%
      );
    }
  }

  .backdrop-bloom {
    inset-inline-start: -10%;
    top: -40%;
    width: 60%;
    height: 140%;

    background: radial-gradient(
      closest-side,
      color-mix(in srgb, var(--tier-metal) 18%, transparent),
      transparent
    );

    @include for-tablet-sm-and-below {
      inset-inline-start: -10%;
      top: -30%;
      width: 120%;
      height: 110%;
    }
  }

  // Glass edge: a 1px stroke that is brightest along the top and gone by the
  // lower third, so the card dissolves into the page instead of ending.
  .backdrop-stroke {
    position: absolute;
    inset: 0;

    padding: var(--ni-1);
    border-radius: inherit;

    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--color-foreground) 20%, transparent) 0%,
      color-mix(in srgb, var(--color-foreground) 7%, transparent) 30%,
      transparent 72%
    );

    mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    mask-composite: exclude;
  }

</style>
