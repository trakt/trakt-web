<script lang="ts">
  import AvatarPill from "$lib/components/avatar-pill/AvatarPill.svelte";
  import AvatarPillSkeleton from "$lib/components/avatar-pill/AvatarPillSkeleton.svelte";
  import BookIcon from "$lib/components/icons/BookIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { toLoreCopy } from "../movie-lore/toLoreCopy.ts";
  import { isCompareHidden } from "./_internal/isCompareHidden.ts";
  import { toLoreSections } from "./_internal/toLoreSections.ts";
  import type { LorePillProps } from "./LorePillProps.ts";
  import { useLore } from "./useLore.ts";
  import { useLoreWatch } from "./useLoreWatch.ts";

  const {
    media,
    seasons = [],
    realityCheck,
    fallback,
  }: LorePillProps = $props();

  const { lore } = useLore(
    fromRune(() => ({ slug: media.slug, type: media.type })),
  );
  const watch = useLoreWatch(fromRune(() => ({ media, seasons })));

  const { buildDrawerLink } = summaryDrawerNavigation();
  const drawerLink = $derived(buildDrawerLink(toLoreCopy(media.type).drawer));

  const sections = $derived(
    $lore && $watch
      ? toLoreSections({
          chapters: $lore.chapters,
          watch: $watch,
          isCompareHidden: isCompareHidden($lore, realityCheck),
        })
      : undefined,
  );

  const caption = $derived.by(() => {
    const openCount =
      sections?.open.filter(({ isLocked }) => !isLocked).length ?? 0;

    if (openCount > 0) {
      return toPluralMessage(
        openCount,
        m.text_movie_lore_things_to_know_one,
        m.text_movie_lore_things_to_know_other,
      );
    }

    return $lore && $lore.watchFor.length > 0
      ? m.text_lore_what_to_watch_for()
      : toPluralMessage(
          sections?.ordered.length ?? 0,
          m.text_movie_lore_things_to_know_one,
          m.text_movie_lore_things_to_know_other,
        );
  });
</script>

{#snippet icon()}
  <BookIcon />
{/snippet}

{#if $lore === null}
  {@render fallback()}
{:else if !$lore || !$watch}
  <AvatarPillSkeleton countWidth="12ch" labelWidth="8ch" />
{:else}
  <AvatarPill
    avatars={[]}
    countLabel={null}
    label={$watch.hasWatched
      ? m.button_text_lore_watched()
      : m.button_text_before_you_watch()}
    {caption}
    ariaLabel={$watch.hasWatched
      ? m.button_label_open_lore_watched({ title: media.title })
      : m.button_label_open_movie_lore({ title: media.title })}
    href={drawerLink.href}
    noscroll={drawerLink.noscroll}
    replacestate={drawerLink.replacestate}
    {icon}
  />
{/if}
