<script lang="ts">
  import CircularLogo from "$lib/components/icons/CircularLogo.svelte";
  import IMDBIcon from "$lib/components/icons/IMDBIcon.svelte";
  import JellyfinLogo from "$lib/components/icons/JellyfinLogo.svelte";
  import LetterboxdIcon from "$lib/components/icons/LetterboxdIcon.svelte";
  import PlexLogo from "$lib/components/icons/PlexLogo.svelte";
  import TvTimeLogo from "$lib/components/icons/TvTimeLogo.svelte";
  import MessageWithLink from "$lib/components/link/MessageWithLink.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import StreamingConnectionStatusSnackbar from "$lib/features/streaming-sync/StreamingConnectionStatusSnackbar.svelte";
  import StreamingServiceBadge from "$lib/features/streaming-sync/StreamingServiceBadge.svelte";
  import { useStreamingConnections } from "$lib/features/streaming-sync/useStreamingConnections.ts";
  import { useStreamingServicesActions } from "$lib/features/streaming-sync/useStreamingServicesActions.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { IMPORT_SOURCE_CONFIGS } from "$lib/sections/settings/import/ImportTypes.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { Snippet } from "svelte";
  import { toWelcomeSyncServices } from "./toWelcomeSyncServices.ts";

  type ImportTileSource = "tvtime" | "imdb" | "letterboxd";

  type LinkTile = {
    name: string;
    label: string;
    href: string;
    logo: Snippet;
  };

  const { connections } = useStreamingConnections();
  const { connect } = useStreamingServicesActions();

  const services = $derived(toWelcomeSyncServices($connections ?? []));
</script>

{#snippet plexLogo()}
  <span class="tile-logo"><PlexLogo /></span>
{/snippet}

{#snippet jellyfinLogo()}
  <span class="tile-logo"><JellyfinLogo /></span>
{/snippet}

{#snippet tvTimeLogo()}
  <span class="tile-logo"><TvTimeLogo /></span>
{/snippet}

{#snippet imdbLogo()}
  <span class="tile-logo"><IMDBIcon /></span>
{/snippet}

{#snippet letterboxdLogo()}
  <span class="tile-logo"><LetterboxdIcon /></span>
{/snippet}

{#snippet importTile(source: ImportTileSource, logo: Snippet)}
  {@const name = IMPORT_SOURCE_CONFIGS[source].name}
  {@render linkTile({
    name,
    label: m.welcome_banner_import_from({ source: name }),
    href: UrlBuilder.settings.data({ source }),
    logo,
  })}
{/snippet}

{#snippet linkTile(tile: LinkTile)}
  <li>
    <a class="welcome-banner-tile" href={tile.href} aria-label={tile.label}>
      <StreamingServiceBadge name={tile.name} size="small" logo={tile.logo} />
      <span class="name ellipsis">{tile.name}</span>
    </a>
  </li>
{/snippet}

<div class="trakt-welcome-banner-main">
  <RenderFor audience="all" device={["tablet-lg", "desktop"]}>
    <div class="welcome-banner-icon" aria-hidden="true">
      <CircularLogo />
    </div>
  </RenderFor>

  <div class="welcome-banner-content">
    <h2 class="bold welcome-banner-title">
      {m.welcome_banner_heading()}
      <RenderFor audience="all" device={["tablet-sm", "mobile"]}>
        <CircularLogo />
      </RenderFor>
    </h2>

    {#if services.length > 0}
      <p class="secondary">
        {m.welcome_banner_sync_prompt()}
        <RenderFor audience="free">
          {m.welcome_banner_sync_free()}
        </RenderFor>
      </p>

      <ul class="welcome-banner-tiles">
        {#each services as service (service.key)}
          <li>
            <button
              class="welcome-banner-tile"
              type="button"
              aria-label={m.button_label_connect_streaming_service({
                service: service.name,
              })}
              onclick={() => connect(service.id, "welcome-banner")}
            >
              <StreamingServiceBadge
                name={service.name}
                source={service.id}
                logoUrl={service.logoUrl}
                size="small"
              />
              <span class="name ellipsis">{service.name}</span>
            </button>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="secondary">
        <MessageWithLink
          message={m.welcome_banner_description()}
          href={UrlBuilder.welcome()}
          target="_self"
        />
      </p>
    {/if}

    <div class="welcome-banner-groups">
      <section class="welcome-banner-group">
        <p class="secondary">{m.welcome_banner_media_server_label()}</p>
        <ul class="welcome-banner-tiles">
          {@render linkTile({
            name: m.label_media_server_plex(),
            label: m.button_label_plex_connect(),
            href: UrlBuilder.settings.sync({ connect: "plex" }),
            logo: plexLogo,
          })}
          {@render linkTile({
            name: m.label_media_server_jellyfin(),
            label: m.button_label_jellyfin_connect(),
            href: UrlBuilder.settings.sync({ connect: "jellyfin" }),
            logo: jellyfinLogo,
          })}
        </ul>
      </section>

      <section class="welcome-banner-group">
        <p class="secondary">{m.welcome_banner_import_label()}</p>
        <ul class="welcome-banner-tiles">
          {@render importTile("tvtime", tvTimeLogo)}
          {@render importTile("imdb", imdbLogo)}
          {@render importTile("letterboxd", letterboxdLogo)}
        </ul>
      </section>
    </div>
  </div>
</div>

<StreamingConnectionStatusSnackbar />

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-welcome-banner-main {
    position: relative;

    display: flex;
    align-items: center;
    gap: var(--gap-l);

    @include for-tablet-sm-and-below {
      flex-direction: column;
      align-items: flex-start;
      gap: var(--gap-m);
    }
  }

  .welcome-banner-icon {
    position: relative;
    flex-shrink: 0;

    display: grid;
    place-items: center;

    width: var(--ni-48);
    height: var(--ni-48);

    :global(svg) {
      width: var(--ni-24);
      height: var(--ni-24);
    }
  }

  .welcome-banner-content {
    position: relative;

    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);

    flex: 1 1 auto;

    @include for-tablet-sm-and-below {
      gap: var(--gap-s);
    }
  }

  .welcome-banner-title {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);

    :global(svg) {
      width: var(--ni-18);
      height: var(--ni-18);
    }
  }

  .welcome-banner-groups {
    display: flex;
    flex-wrap: wrap;
    gap: var(--gap-l);

    padding-block-start: var(--gap-m);
  }

  .welcome-banner-group {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);

    & + .welcome-banner-group {
      padding-inline-start: var(--gap-l);
      border-inline-start: var(--border-thickness-xxs) solid
        color-mix(in srgb, var(--color-foreground) 8%, transparent);

      @include for-tablet-sm-and-below {
        padding-inline-start: 0;
        border-inline-start: none;
      }
    }
  }

  .welcome-banner-tiles {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--gap-s);

    margin: 0;
    padding: 0;
    padding-block-start: var(--gap-xs);

    list-style: none;
  }

  .welcome-banner-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-6);

    max-width: var(--ni-96);
    padding: 0;

    background: transparent;
    border: none;
    color: inherit;
    font: inherit;
    text-decoration: none;
    cursor: pointer;

    transition: transform var(--transition-increment) ease-in-out;

    &:active {
      transform: scale(0.98);
    }

    .name {
      max-width: 100%;

      color: var(--color-text-secondary);
      font-size: var(--font-size-tag);
      text-align: center;
    }

    .tile-logo {
      display: flex;
      align-items: center;
      justify-content: center;

      width: 100%;
      height: 100%;

      color: var(--color-text-primary);

      :global(svg) {
        width: auto;
        height: 100%;
        max-width: 100%;
      }
    }
  }
</style>
