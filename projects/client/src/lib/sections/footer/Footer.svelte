<script lang="ts">
  import FooterContent from "./components/FooterContent.svelte";
  import { FOOTER_CLASS_NAME } from "./constants";
</script>

<footer class={FOOTER_CLASS_NAME}>
  <FooterContent />
</footer>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-footer {
    position: relative;

    margin-top: calc(var(--floating-toast-height, 0px) + var(--gap-xxl));
    margin-inline-start: var(--layout-sidebar-distance);

    padding-inline-start: var(--layout-distance-side);
    padding-inline-end: var(--layout-distance-side);

    &::before {
      content: "";

      position: absolute;
      inset-block-start: 0;
      inset-inline: 0;

      height: var(--border-thickness-xxs);

      background: linear-gradient(
        to right,
        transparent,
        var(--color-footer-divider) var(--ni-96)
      );
      transform: scaleX(var(--rtl-sign));
    }

    @include for-tablet-sm-and-below {
      margin-top: var(--gap-xl);

      border-top: var(--border-thickness-xxs) solid var(--color-footer-divider);

      &::before {
        display: none;
      }
    }
  }
</style>
