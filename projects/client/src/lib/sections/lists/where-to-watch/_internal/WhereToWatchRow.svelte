<script lang="ts">
  import ExternalLinkIcon from "$lib/components/icons/ExternalLinkIcon.svelte";
  import type { WhereToWatchRowProps } from "./models/WhereToWatchRowProps";
  import WhereToWatchLogo from "./WhereToWatchLogo.svelte";
  import WhereToWatchServiceLink from "./WhereToWatchServiceLink.svelte";

  const {
    source,
    name,
    country,
    is4k = false,
    service,
    linkIcon = true,
    quiet = false,
    expanded,
    label,
    onclick,
    leading,
    meta,
    end,
    trail,
  }: WhereToWatchRowProps = $props();
</script>

{#snippet content()}
  <span class="row-logo">
    {#if leading}
      {@render leading()}
    {:else}
      <WhereToWatchLogo {source} {country} size="row" />
    {/if}
  </span>

  <span class="row-info">
    <span class="row-name-line">
      <span class="row-name">{name}</span>
      {#if is4k}
        <span class="row-4k">4K</span>
      {/if}
    </span>
    {#if meta}
      <span class="row-meta">{@render meta()}</span>
    {/if}
  </span>

  {#if end}
    {@render end()}
  {/if}

  {#if trail}
    <span class="row-trail">{@render trail()}</span>
  {:else if service && linkIcon}
    <span class="row-trail"><ExternalLinkIcon size="small" /></span>
  {/if}
{/snippet}

<div class="trakt-where-to-watch-row" data-quiet={quiet}>
  {#if service}
    <WhereToWatchServiceLink {service}>
      <span class="row">{@render content()}</span>
    </WhereToWatchServiceLink>
  {:else}
    <button
      type="button"
      class="row"
      aria-expanded={expanded}
      aria-label={label}
      {onclick}
    >
      {@render content()}
    </button>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-where-to-watch-row {
    --row-inset: calc(var(--ni-4) * 2);

    :global(.trakt-link) {
      display: block;
      text-decoration: none;
      color: var(--color-text-primary);

      &:hover {
        color: var(--color-text-primary);
      }
    }
  }

  .row {
    display: flex;
    align-items: center;
    gap: var(--ni-14);

    min-height: var(--ni-52);
    margin-inline: calc(-1 * var(--row-inset));
    padding: var(--ni-8) var(--row-inset);
    box-sizing: border-box;
    width: calc(100% + 2 * var(--row-inset));

    border-radius: var(--border-radius-m);
    color: var(--color-text-primary);

    transition: background-color var(--transition-increment) ease-in-out;

    @include for-mouse {
      &:hover {
        background-color: color-mix(
          in srgb,
          var(--color-foreground) 5%,
          transparent
        );
      }
    }
  }

  button.row {
    border: none;
    background: none;
    font: inherit;
    text-align: start;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--color-input-focus);
    }
  }

  .row-logo {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;

    width: var(--ni-56);
    height: var(--ni-40);
  }

  .row-info {
    flex: 1;
    min-width: 0;

    display: flex;
    flex-direction: column;
    gap: var(--ni-2);
  }

  .row-name-line {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
    min-width: 0;
  }

  .row-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    font-size: var(--ni-16);
    font-weight: 700;
    line-height: var(--ni-20);
    color: var(--color-text-primary);
  }

  [data-quiet="true"] {
    .row {
      min-height: var(--ni-44);
    }

    .row-name {
      font-size: var(--ni-14);
      font-weight: 600;
      color: var(--color-text-secondary);
    }

    .row:hover .row-name {
      color: var(--color-text-primary);
    }
  }

  .row-4k {
    flex: none;
    display: inline-flex;
    align-items: center;

    height: var(--ni-16);
    padding-inline: var(--ni-6);
    border-radius: var(--ni-4);
    box-shadow: inset 0 0 0 var(--ni-1)
      color-mix(in srgb, var(--color-foreground) 22%, transparent);

    font-size: var(--ni-10);
    font-weight: 700;
    letter-spacing: 0.06em;
    line-height: var(--ni-16);
    color: var(--color-text-secondary);
  }

  .row-meta {
    display: flex;
    align-items: center;
    gap: var(--ni-6);
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;

    font-size: var(--ni-14);
    line-height: var(--ni-18);
    color: var(--color-text-secondary);
  }

  .row-trail {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;

    width: var(--ni-24);
    color: var(--color-text-primary);
    opacity: 0.55;

    transition: opacity var(--transition-increment) ease-out;

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }

  .row:hover .row-trail {
    opacity: 0.9;
  }
</style>
