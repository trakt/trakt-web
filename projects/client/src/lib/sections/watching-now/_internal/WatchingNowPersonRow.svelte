<script lang="ts">
  import PersonRow from "$lib/sections/components/person-row/PersonRow.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { WatchingNowEntry } from "../models/WatchingNowEntry.ts";
  import { toWatchingTitles } from "./toWatchingTitles.ts";
  import WatchingNowProgress from "./WatchingNowProgress.svelte";

  const {
    entry,
    withTitle = false,
    onclick,
  }: {
    entry: WatchingNowEntry;
    withTitle?: boolean;
    onclick?: () => void;
  } = $props();

  const caption = $derived.by(() => {
    const { title, subtitle } = toWatchingTitles(entry.nowPlaying);
    return [withTitle ? title : null, subtitle]
      .filter((part) => part != null)
      .join(" · ");
  });
  const profileHref = $derived(
    entry.user.slug == null
      ? undefined
      : UrlBuilder.profile.user(entry.user.slug),
  );
</script>

{#snippet meta()}
  {caption}
{/snippet}

{#snippet footer()}
  <WatchingNowProgress nowPlaying={entry.nowPlaying} layout="inline" />
{/snippet}

<PersonRow
  user={entry.user}
  href={profileHref}
  {onclick}
  meta={caption ? meta : undefined}
  {footer}
/>
