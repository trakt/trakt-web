<script lang="ts">
  import EditModeButton from "$lib/features/edit-mode/EditModeButton.svelte";
  import FeatureFlagTool from "$lib/features/feature-flag/FeatureFlagTool.svelte";
  import AppLinks from "./AppLinks.svelte";
  import CopyRight from "./CopyRight.svelte";
  import ExternalLinks from "./ExternalLinks.svelte";
  import FooterLogo from "./FooterLogo.svelte";
  import PageLinks from "./PageLinks.svelte";
</script>

<div class="trakt-footer-content">
  <div class="footer-logo">
    <FooterLogo />
  </div>

  <div class="footer-links">
    <PageLinks />
  </div>

  <div class="footer-socials">
    <ExternalLinks />
  </div>

  <div class="footer-bottom">
    <div class="footer-copyright">
      <CopyRight />
    </div>

    <div class="footer-apps">
      <AppLinks />
    </div>

    <div class="footer-tools">
      <EditModeButton />
      <FeatureFlagTool />
    </div>
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-footer-content {
    display: grid;
    grid-template-columns: auto 1fr auto;
    grid-template-areas:
      "logo links socials"
      "bottom bottom bottom";
    align-items: center;
    column-gap: var(--gap-xl);
    row-gap: var(--gap-m);

    padding-block: var(--gap-l);

    .footer-logo {
      grid-area: logo;
    }

    .footer-links {
      grid-area: links;
    }

    .footer-socials {
      grid-area: socials;
      justify-self: end;
    }

    .footer-bottom {
      grid-area: bottom;

      display: grid;
      grid-template-columns: 1fr auto auto;
      grid-template-areas: "copyright apps tools";
      align-items: center;
      column-gap: var(--gap-xl);
      row-gap: var(--gap-m);
    }

    .footer-copyright {
      grid-area: copyright;
    }

    .footer-apps {
      grid-area: apps;
    }

    .footer-tools {
      grid-area: tools;

      display: flex;
      align-items: center;
      gap: var(--gap-s);

      :global(.trakt-action-button) {
        --button-size: var(--ni-32);
      }
    }

    @include for-tablet-lg-and-below {
      grid-template-columns: 1fr auto;
      grid-template-areas:
        "logo socials"
        "links links"
        "bottom bottom";
      column-gap: var(--gap-m);

      .footer-bottom {
        column-gap: var(--gap-m);
        grid-template-columns: 1fr auto;
        grid-template-areas:
          "apps apps"
          "copyright tools";
      }
    }
  }
</style>
