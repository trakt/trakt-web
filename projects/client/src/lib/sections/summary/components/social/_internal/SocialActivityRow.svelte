<script lang="ts">
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import PersonRow from "$lib/sections/components/person-row/PersonRow.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import SocialActivityLine from "../SocialActivityLine.svelte";
  import type { SocialActivityRowProps } from "./SocialActivityRowProps.ts";

  const { row }: SocialActivityRowProps = $props();

  const profileHref = $derived(
    row.user.slug == null ? undefined : UrlBuilder.profile.user(row.user.slug),
  );
</script>

<!--
  The Social column's line, fact for fact and in the same order, with the
  drawer's extra room spent on the time watched and a link to the review.
  Someone who shared the title with you says so first, on a line of its own:
  sharing the activity line pushed the score off its end.
-->
{#snippet activityLine()}
  {#if row.activity}
    <SocialActivityLine entry={row.activity} detailed />
  {/if}
{/snippet}

{#snippet sharedLine()}
  <span class="shared-fact">
    <span class="shared-glyph" aria-hidden="true">
      <ShareIcon />
    </span>
    <span class="shared-text">{m.text_shared_with_you()}</span>
  </span>
{/snippet}

{#snippet sharedActivityLine()}
  <span class="shared-activity-line">{@render activityLine()}</span>
{/snippet}

<PersonRow
  user={row.user}
  href={profileHref}
  meta={row.isShared ? sharedLine : activityLine}
  footer={row.isShared && row.activity ? sharedActivityLine : undefined}
/>

<style>
  .shared-fact {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-4);
  }

  /* Set on the spans themselves: the global sheet types every bare span. */
  .shared-fact,
  .shared-text {
    font-size: inherit;
    color: inherit;
    white-space: nowrap;
  }

  /* Through the row, as PersonRow's own meta: Link pins its spans' colour. */
  :global(.trakt-person-row) .shared-activity-line {
    display: block;
    font-size: var(--font-size-person-meta);
    color: var(--color-text-secondary);
  }

  .shared-glyph {
    display: inline-flex;
    flex: none;

    width: var(--ni-12);
    height: var(--ni-12);

    :global(svg) {
      width: 100%;
      height: 100%;
    }
  }
</style>
