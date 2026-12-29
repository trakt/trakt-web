<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { print, PrintTarget } from "$lib/utils/console/print";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { useInstallPrompt } from "../stores/useInstallPrompt";
  import { useTrackFooterLink } from "../stores/useTrackFooterLink";

  const trackLink = useTrackFooterLink();
  const install = useInstallPrompt();

  async function handleInstall(ev: MouseEvent) {
    ev.preventDefault();

    trackLink("pwa-install");
    const installed = await install.prompt();

    if (installed) {
      print(PrintTarget.PWA, "info", "Installation was successful!");
    }
  }
</script>

<p class="trakt-app-links">
  <span class="app-links-title">{m.text_footer_get_the_apps()}</span>

  <Link
    href={UrlBuilder.app.ios()}
    target="_blank"
    color="inherit"
    label={m.link_label_ios_app()}
    onclick={() => trackLink("ios-app")}
  >
    iOS
  </Link>

  <span class="app-links-separator" aria-hidden="true">·</span>

  <Link
    href={UrlBuilder.app.android()}
    target="_blank"
    color="inherit"
    label={m.link_label_android_app()}
    onclick={() => trackLink("android-app")}
  >
    Android
  </Link>

  {#if $install}
    <span class="app-links-separator" aria-hidden="true">·</span>

    <Link
      href="#"
      color="inherit"
      label={m.link_label_install_pwa()}
      onclick={handleInstall}
    >
      {m.link_text_web_app()}
    </Link>
  {/if}
</p>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-app-links {
    display: flex;
    align-items: baseline;
    gap: var(--gap-xxs);

    color: var(--color-text-primary);
    white-space: nowrap;

    @include for-mobile {
      flex-wrap: wrap;
      white-space: normal;
    }

    .app-links-title,
    .app-links-separator {
      color: var(--color-text-secondary);
    }

    :global(.trakt-link) {
      text-decoration-thickness: var(--ni-1);
      text-underline-offset: var(--ni-4);
      text-decoration-color: color-mix(
        in srgb,
        var(--color-text-primary) 40%,
        transparent
      );
    }

    @include for-mouse {
      :global(.trakt-link:hover) {
        text-decoration-color: var(--color-text-primary);
      }
    }
  }
</style>
