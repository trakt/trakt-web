<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";

  const { src }: { src: string } = $props();
</script>

<div class="trakt-list-masthead-backdrop" aria-hidden="true">
  <CrossOriginImage {src} alt="" />
</div>

<style lang="scss">
  @use "../../../summary/components/header-kit/backdropDissolve" as dissolve;

  .trakt-list-masthead-backdrop {
    position: relative;

    width: 100%;
    height: 100%;

    overflow: hidden;
    pointer-events: none;

    @include dissolve.backdrop-dissolve;

    &::after {
      content: "";
      position: absolute;
      inset: 0;

      @include dissolve.backdrop-veil;
    }

    :global(img) {
      display: block;

      width: 100%;
      height: 100%;

      object-fit: cover;
      object-position: center 30%;

      transform: scale(1.6);
      filter: blur(var(--ni-40)) saturate(1.2);
    }
  }
</style>
