<script lang="ts">
  import GithubIcon from "$lib/components/icons/GithubIcon.svelte";
  import RedditIcon from "$lib/components/icons/RedditIcon.svelte";
  import StatusIcon from "$lib/components/icons/StatusIcon.svelte";
  import XLogoIcon from "$lib/components/icons/XLogoIcon.svelte";
  import YouTubeLogoIcon from "$lib/components/icons/YouTubeLogoIcon.svelte";

  import Link from "$lib/components/link/Link.svelte";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { useTrackFooterLink } from "../stores/useTrackFooterLink";

  const trackLink = useTrackFooterLink();
</script>

<div class="trakt-external-links">
  <Tooltip content={m.link_label_reddit()} variant="compact">
    <Link
      href={UrlBuilder.socialMedia.reddit()}
      target="_blank"
      label={m.link_label_reddit()}
      onclick={() => trackLink("reddit")}
    >
      <RedditIcon />
    </Link>
  </Tooltip>

  <Tooltip content={m.link_label_x()} variant="compact">
    <Link
      href={UrlBuilder.socialMedia.x()}
      target="_blank"
      label={m.link_label_x()}
      onclick={() => trackLink("x")}
    >
      <XLogoIcon />
    </Link>
  </Tooltip>

  <Tooltip content={m.link_label_youtube()} variant="compact">
    <Link
      href={UrlBuilder.socialMedia.youtube()}
      target="_blank"
      label={m.link_label_youtube()}
      onclick={() => trackLink("youtube")}
    >
      <YouTubeLogoIcon />
    </Link>
  </Tooltip>

  <Tooltip content={m.link_label_github()} variant="compact">
    <Link
      href={UrlBuilder.github.web()}
      target="_blank"
      label={m.link_label_github()}
      onclick={() => trackLink("github-web")}
    >
      <GithubIcon />
    </Link>
  </Tooltip>

  <Tooltip content={m.link_label_status()} variant="compact">
    <Link
      href={UrlBuilder.status()}
      target="_blank"
      label={m.link_label_status()}
      onclick={() => trackLink("status")}
    >
      <StatusIcon />
    </Link>
  </Tooltip>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-external-links {
    --external-link-size: var(--ni-36);

    display: flex;
    align-items: center;
    gap: var(--gap-micro);

    @include for-mobile {
      --external-link-size: var(--ni-32);

      flex-wrap: wrap;
      justify-content: flex-end;
    }

    :global(.trakt-link) {
      height: var(--external-link-size);
      width: var(--external-link-size);
      border-radius: 50%;

      display: flex;
      justify-content: center;
      align-items: center;

      transition: background-color var(--transition-increment) ease;
    }

    :global(.trakt-link svg) {
      height: var(--ni-18);
      width: auto;

      color: var(--color-text-secondary);
      transition: color var(--transition-increment) ease;
    }

    @include for-mouse {
      :global(.trakt-link:hover) {
        background-color: color-mix(
          in srgb,
          var(--color-text-primary) 8%,
          transparent
        );
      }

      :global(.trakt-link:hover svg) {
        color: var(--color-text-primary);
      }
    }
  }
</style>
