<script lang="ts">
  import Logo from "$lib/components/logo/Logo.svelte";
</script>

<div class="trakt-footer-logo">
  <Logo />
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-footer-logo {
    --footer-logo-height: var(--ni-24);

    height: var(--footer-logo-height);
    display: flex;

    @include for-mobile {
      --footer-logo-height: var(--ni-22);
    }

    :global(svg) {
      height: 100%;
      width: auto;
    }
  }
</style>
