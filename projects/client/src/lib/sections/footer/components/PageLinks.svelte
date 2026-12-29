<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import FooterVipLink from "./FooterVipLink.svelte";
  import { useVipHref } from "$lib/features/upsell/useVipHref";

  const vipHref = useVipHref();

  const { user } = useUser();
</script>

{#snippet vipLink()}
  <Link color="inherit" underline="none" href={vipHref("footer-link")}>
    <span class="bold">VIP</span>
  </Link>
{/snippet}

<div class="trakt-page-links">
  <RenderFor audience="free"><FooterVipLink /></RenderFor>
  <RenderFor audience="public">{@render vipLink()}</RenderFor>
  <RenderFor audience="vip">{@render vipLink()}</RenderFor>
  <Link color="inherit" underline="none" href={UrlBuilder.about()}>
    <span class="bold">{m.link_text_about()}</span>
  </Link>
  <Link color="inherit" underline="none" href={UrlBuilder.branding()}>
    <span class="bold">{m.link_text_branding()}</span>
  </Link>
  <Link
    color="inherit"
    underline="none"
    href={UrlBuilder.og.support($user?.slug)}
    target="_blank"
    rel="noopener noreferrer"
  >
    <span class="bold">{m.link_text_support()}</span>
  </Link>
  <Link
    color="inherit"
    underline="none"
    href={UrlBuilder.feedback()}
    target="_blank"
    rel="noopener noreferrer"
  >
    <span class="bold">{m.link_text_feedback()}</span>
  </Link>
  <Link
    color="inherit"
    underline="none"
    href={UrlBuilder.developer.home()}
    target="_blank"
    rel="noopener noreferrer"
  >
    <span class="bold">{m.link_text_developer()}</span>
  </Link>
  <Link color="inherit" underline="none" href={UrlBuilder.terms()}>
    <span class="bold">{m.link_text_terms()}</span>
  </Link>
  <Link color="inherit" underline="none" href={UrlBuilder.privacy()}>
    <span class="bold">{m.link_text_privacy()}</span>
  </Link>
  <Link color="inherit" underline="none" href={UrlBuilder.dataSources()}>
    <span class="bold">{m.link_text_data()}</span>
  </Link>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-page-links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--gap-xs) clamp(var(--gap-m), calc(4vw - 1.625rem), var(--gap-l));

    color: var(--color-text-secondary);

    @include for-mobile {
      gap: var(--gap-xs) var(--gap-m);

      :global(.trakt-link) {
        min-width: calc((100% - 2 * var(--gap-m)) / 3 - 1px);
      }
    }

    @include for-mouse {
      :global(.trakt-link:hover) {
        color: var(--color-text-primary);
      }
    }

    :global(.trakt-link:focus-visible) {
      color: var(--color-text-primary);
    }
  }
</style>
