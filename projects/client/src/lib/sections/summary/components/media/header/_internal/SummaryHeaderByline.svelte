<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import MessageWithLink from "$lib/components/link/MessageWithLink.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { ExtendedMediaType } from "$lib/requests/models/ExtendedMediaType";
  import type { MediaCrew } from "$lib/requests/models/MediaCrew";
  import { mapToMainCredit } from "../../../_internal/mapToMainCredit.ts";

  /*
    "Directed by <name>" for films, "Created by <name>" for shows - the label
    switches on media type inside mapToMainCredit, which the existing header
    already uses, so the two stay in step.

    `stacked` sets the role on its own line above the name. The masthead's credits
    column uses it to gain vertical lines, so the three columns of its strip end up
    a comparable height instead of the credits column sitting half-empty.
  */
  const {
    type,
    crew,
    layout = "inline",
    isRoleDroppedOnPhone = false,
    more,
  }: {
    type: ExtendedMediaType;
    crew: MediaCrew;
    layout?: "inline" | "stacked";
    /** Phone keeps the linked name and drops the "Directed by" lead-in. */
    isRoleDroppedOnPhone?: boolean;
    /** Where the phone's "+N" chip leads: the details, with everyone credited. */
    more?: { href: string; label: string };
  } = $props();

  const mainCredit = $derived(mapToMainCredit(type, crew));
</script>

<!-- The details link is built from the page URL, so it is already resolved. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
{#if mainCredit}
  {#if layout === "stacked"}
    <div class="trakt-summary-header-byline" data-layout="stacked">
      <span class="byline-role">{mainCredit.label}</span>
      <span class="byline-names">
        <Link
          href={UrlBuilder.people(mainCredit.key, mainCredit.positions)}
          target="_self">{mainCredit.name}</Link
        >{#if mainCredit.others?.[0]}<span class="byline-separator">, </span
          ><Link
            href={UrlBuilder.people(
              mainCredit.others[0].key,
              mainCredit.positions,
            )}
            target="_self">{mainCredit.others[0].name}</Link
          >{/if}
      </span>
    </div>
  {:else}
    <p
      class="trakt-summary-header-byline"
      data-layout="inline"
      data-role-dropped-on-phone={isRoleDroppedOnPhone || undefined}
    >
      <span class="byline-full"
        ><MessageWithLink
          message={mainCredit.text}
          href={UrlBuilder.people(mainCredit.key, mainCredit.positions)}
          target="_self"
        /></span
      >{#if isRoleDroppedOnPhone}<span class="byline-name-only"
          ><Link
            href={UrlBuilder.people(mainCredit.key, mainCredit.positions)}
            target="_self">{mainCredit.name}</Link
          ></span
        >{/if}{#if mainCredit.others?.[0]}<span class="byline-others"
          ><span class="byline-separator">,&nbsp;</span><Link
            href={UrlBuilder.people(
              mainCredit.others[0].key,
              mainCredit.positions,
            )}
            target="_self">{mainCredit.others[0].name}</Link
          ></span
        >{/if}{#if more && mainCredit.othersCount > 0}<a
          class="byline-more"
          href={more.href}
          aria-label={more.label}
          data-sveltekit-noscroll
          data-sveltekit-replacestate
          data-sveltekit-keepfocus
          >{m.text_byline_more_people({ count: mainCredit.othersCount })}</a
        >{/if}
    </p>
  {/if}
{/if}
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-summary-header-byline {
    font-size: var(--byline-size, var(--ni-16));
    color: var(--color-text-quiet);

    margin: 0;

    &[data-layout="stacked"] {
      display: flex;
      flex-direction: column;
      gap: var(--ni-2);
    }

    :global(.trakt-link) {
      color: var(--color-text-primary);
      font-weight: 600;
      text-underline-offset: var(--ni-3);
      text-decoration-thickness: var(--ni-1);
    }
  }

  /* A bare `span` is 14px by element selector; these wrappers must not resize the text. */
  .byline-full,
  .byline-name-only,
  .byline-others {
    font-size: inherit;
  }

  .byline-name-only,
  .byline-more {
    display: none;
  }

  /*
    Phone swaps the sentence for the bare name. Phone and tablet underline
    names the same way: always visible, in the link purple, white on hover.
  */
  @include for-tablet-lg-and-below {
    .trakt-summary-header-byline[data-layout="inline"] :global(.trakt-link) {
      text-decoration-color: var(--purple-400);
      text-decoration-thickness: calc(var(--ni-1) * 1.5);
      text-underline-offset: var(--ni-4);
    }

    @include for-mouse {
      .trakt-summary-header-byline[data-layout="inline"]
        :global(.trakt-link:hover) {
        text-decoration-color: var(--color-text-primary);
      }
    }
  }

  @include for-tablet-sm-and-below {
    [data-role-dropped-on-phone] {
      display: flex;
      align-items: center;
      min-width: 0;

      .byline-full {
        display: none;
      }

      /* When the row runs out of room, the name gives way to an ellipsis. */
      .byline-name-only {
        display: block;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;

        /* Room for the underline, which hangs below the clipped box. */
        padding-block: var(--ni-4);
        margin-block: calc(-1 * var(--ni-4));
      }

      /* One name and a count of the rest keeps the credits on one line. */
      .byline-others {
        display: none;
      }

      .byline-more {
        position: relative;
        display: inline-flex;
        align-items: center;

        height: var(--ni-22);
        margin-inline-start: var(--ni-8);
        padding-inline: 7px;
        border-radius: var(--border-radius-pill);
        vertical-align: middle;

        font-size: var(--ni-12);
        font-weight: 700;
        text-decoration: none;
        color: var(--color-text-primary);
        background-color: color-mix(
          in srgb,
          var(--color-foreground) 10%,
          transparent
        );

        /* A 44px target around the 22px chip. */
        &::before {
          content: "";
          position: absolute;
          inset: calc(-1 * var(--ni-11)) calc(-1 * var(--ni-4));
        }
      }
    }
  }

  .byline-role {
    font-size: var(--font-size-text-small);
    color: var(--color-text-quiet);
  }
</style>
