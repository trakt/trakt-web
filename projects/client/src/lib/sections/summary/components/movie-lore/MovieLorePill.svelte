<script lang="ts">
  import AvatarPill from "$lib/components/avatar-pill/AvatarPill.svelte";
  import AvatarPillSkeleton from "$lib/components/avatar-pill/AvatarPillSkeleton.svelte";
  import BookIcon from "$lib/components/icons/BookIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MovieEntry } from "$lib/requests/models/MovieEntry.ts";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { toEarlierFilmsLabel } from "./toEarlierFilmsLabel.ts";
  import { useMediaLore } from "./useMediaLore.ts";

  const { media }: {
    media: Pick<MovieEntry | ShowEntry, "slug" | "title" | "type">;
  } = $props();

  const { lore } = useMediaLore(
    fromRune(() => ({ slug: media.slug, type: media.type })),
  );

  const { buildDrawerLink } = summaryDrawerNavigation();
  const drawerLink = $derived(buildDrawerLink(
      media.type === "movie"
        ? SummaryDrawers.MovieLore
        : SummaryDrawers.ShowLore,
    ));

  const earlierCount = $derived($lore?.earlier.length ?? 0);
</script>

{#snippet icon()}
  <BookIcon />
{/snippet}

{#if $lore === undefined}
  <AvatarPillSkeleton countWidth="12ch" labelWidth="8ch" />
{:else if $lore}
  <AvatarPill
    avatars={[]}
    countLabel={earlierCount > 0 ? m.button_text_before_you_watch() : null}
    label={earlierCount > 0
      ? toEarlierFilmsLabel(earlierCount)
      : m.button_text_before_you_watch()}
    ariaLabel={m.button_label_open_movie_lore({ title: media.title })}
    href={drawerLink.href}
    noscroll={drawerLink.noscroll}
    replacestate={drawerLink.replacestate}
    {icon}
  />
{/if}
