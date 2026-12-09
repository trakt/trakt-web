<script lang="ts">
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import { useMedia } from "$lib/stores/css/useMedia";
  import { breakpointTabletSmMax } from "$style/scss/variables/index.ts";
  import ExternalLinkAction from "../../_internal/ExternalLinkAction.svelte";
  import SummaryActionsBar from "../../_internal/SummaryActionsBar.svelte";
  import SocialMediaLinks from "../v2/_internal/SocialMediaLinks.svelte";
  import { hasSocialMediaLinks } from "../v2/_internal/hasSocialMediaLinks";
  import type { PersonStat } from "./PersonStat.ts";

  /*
    The person's actions on the title page's own pill bar: how much work there
    is, where else to find them, then share and the menu. On a phone the bar
    runs gutter to gutter and share moves into the menu.
  */
  const {
    person,
    stats,
  }: {
    person: PersonSummary;
    stats: ReadonlyArray<PersonStat>;
  } = $props();

  const isPhone = useMedia(`(max-width: ${breakpointTabletSmMax})`);

  const hasLinks = $derived(hasSocialMediaLinks(person) || Boolean(person.imdb));
  /* On a phone the menu carries share; elsewhere there is nothing to put in it. */
  const hasMenu = $derived($isPhone);
</script>

{#snippet menu()}
  <RenderFor audience="all" device={["mobile", "tablet-sm"]}>
    <ShareButton
      title={person.name}
      source={{ id: "person" }}
      style="dropdown-item"
    />
  </RenderFor>
{/snippet}

<div class="trakt-person-actions-bar">
  <SummaryActionsBar
    popup={hasMenu ? { actions: menu, title: person.name } : undefined}
  >
    {#if stats.length > 0}
      <span class="bar-stats">
        {#each stats as stat (stat.key)}
          <Link
            href={stat.href}
            target="_self"
            color="inherit"
            label={m.link_label_view_person_credits({
              credits: stat.label,
              name: person.name,
            })}
          >
            <span class="bar-stat">
              <span class="stat-value">{stat.value}</span>
              <span class="stat-label">{stat.label}</span>
            </span>
          </Link>
        {/each}
      </span>
    {/if}

    {#if hasLinks}
      {#if stats.length > 0}
        <span class="bar-divider" aria-hidden="true"></span>
      {/if}

      <span class="bar-group">
        <SocialMediaLinks {person} />
        {#if person.imdb}
          <ExternalLinkAction
            id={person.imdb}
            type="imdb-person"
            source="person-summary"
          />
        {/if}
      </span>
    {/if}

    <span class="bar-divider is-before-end" aria-hidden="true"></span>

    <RenderFor audience="all" device={["tablet-lg", "desktop"]}>
      <ShareButton title={person.name} source={{ id: "person" }} />
    </RenderFor>
  </SummaryActionsBar>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-person-actions-bar {
    --summary-actions-bar-width: max-content;

    display: flex;
    justify-content: center;

    max-width: 100%;

    @include for-tablet-sm-and-below {
      --summary-actions-bar-width: 100%;

      width: 100%;
    }

    :global(a) {
      text-decoration: none;
      border-radius: var(--border-radius-pill);
    }

    /* The bar sizes every icon to 16px; the brand marks need a step more. */
    :global(.trakt-summary-actions-bar .trakt-action-button svg) {
      width: var(--ni-20);
      height: var(--ni-20);
    }
  }

  .bar-stats,
  .bar-group {
    display: flex;
    align-items: center;
  }

  .bar-group {
    gap: var(--gap-xs);
  }

  .bar-stat {
    display: inline-flex;
    align-items: baseline;
    gap: var(--ni-6);

    height: var(--ni-40);
    padding: 0 var(--ni-14);
    box-sizing: border-box;
    border-radius: var(--border-radius-pill);

    line-height: var(--ni-40);
    white-space: nowrap;

    transition: background-color var(--transition-increment) ease-in-out;
  }

  /* Sized on the spans: the global sheet sets every bare span to 14px. */
  .bar-stat .stat-value {
    font-size: calc(var(--ni-14) + var(--ni-1));
    font-weight: 700;
    color: var(--color-text-primary);
  }

  .bar-stat .stat-label {
    font-size: var(--font-size-text);
    color: var(--color-text-secondary);
  }

  @include for-mouse {
    .bar-stat:hover {
      background-color: color-mix(
        in srgb,
        var(--color-foreground) 10%,
        transparent
      );
    }
  }

  :global(.trakt-person-actions-bar a:focus-visible .bar-stat) {
    background-color: color-mix(
      in srgb,
      var(--color-foreground) 10%,
      transparent
    );
  }

  .bar-divider {
    flex: none;

    width: var(--ni-1);
    height: var(--ni-24);

    background: color-mix(in srgb, var(--color-foreground) 10%, transparent);
  }

  /* Nothing follows it when share is in the menu and there is no menu. */
  .bar-divider.is-before-end:last-child {
    display: none;
  }
</style>
