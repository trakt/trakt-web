<script lang="ts">
  import { page } from "$app/state";
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Button from "$lib/components/buttons/Button.svelte";
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import { replaceDrawerUrl } from "$lib/components/drawer/replaceDrawerUrl.ts";
  import CaretLeftIcon from "$lib/components/icons/CaretLeftIcon.svelte";
  import TabView from "$lib/components/tabs/TabView.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { TAB_PARAM, TOPIC_PARAM } from "$lib/sections/summary/constants.ts";
  import type { LoreV2Chapter } from "$lib/requests/models/LoreV2.ts";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { onMount, tick } from "svelte";
  import { SvelteSet } from "svelte/reactivity";
  import RecapHero from "../../_internal/RecapHero.svelte";
  import RecapHeroPlay from "../../_internal/RecapHeroPlay.svelte";
  import { toReadingTimeLabel } from "../../_internal/toReadingTimeLabel.ts";
  import { useDrawerTab } from "../../_internal/useDrawerTab.svelte.ts";
  import MovieLoreBeforeYouWatch from "../../movie-lore/MovieLoreBeforeYouWatch.svelte";
  import { useMediaLore } from "../../movie-lore/useMediaLore.ts";
  import { useLoreWatch } from "../useLoreWatch.ts";
  import { hasSetupRecap } from "./hasSetupRecap.ts";
  import { isCompareHidden } from "./isCompareHidden.ts";
  import { isLoreOpen } from "./isLoreOpen.ts";
  import LoreChapterList from "./LoreChapterList.svelte";
  import LoreChapterView from "./LoreChapterView.svelte";
  import type { LoreDrawerProps } from "./LoreDrawerProps.ts";
  import LoreFullStory from "./LoreFullStory.svelte";
  import LoreSkeleton from "./LoreSkeleton.svelte";
  import LoreStory from "./LoreStory.svelte";
  import type { LoreStoryPlace } from "./LoreStoryPlace.ts";
  import { toChapterPictures } from "./toChapterPictures.ts";
  import { toChapterTexts } from "./toChapterTexts.ts";
  import { toEntriesLabel } from "./toEntriesLabel.ts";
  import { toFormLabel } from "./toFormLabel.ts";
  import { toLoreSections } from "./toLoreSections.ts";
  import { toNextChapter } from "./toNextChapter.ts";

  const {
    lore,
    media,
    seasons,
    realityCheck,
    isVip,
    onClose,
  }: LoreDrawerProps = $props();

  const isMovie = $derived(media.type === "movie");

  const { track: trackMovieOpen } = useTrack(AnalyticsEvent.MovieLoreOpen);
  const { track: trackMovieTab } = useTrack(AnalyticsEvent.MovieLoreTab);
  const { track: trackMovieReveal } = useTrack(AnalyticsEvent.MovieLoreReveal);
  const { track: trackMovieChapter } = useTrack(AnalyticsEvent.MovieLoreChapter);
  const { track: trackMovieStory } = useTrack(AnalyticsEvent.MovieLoreStory);
  const { track: trackShowOpen } = useTrack(AnalyticsEvent.ShowLoreOpen);
  const { track: trackShowTab } = useTrack(AnalyticsEvent.ShowLoreTab);
  const { track: trackShowReveal } = useTrack(AnalyticsEvent.ShowLoreReveal);
  const { track: trackShowChapter } = useTrack(AnalyticsEvent.ShowLoreChapter);
  const { track: trackShowStory } = useTrack(AnalyticsEvent.ShowLoreStory);

  onMount(() => (isMovie ? trackMovieOpen() : trackShowOpen()));

  const trackReveal = () => (isMovie ? trackMovieReveal() : trackShowReveal());
  const trackChapter = () =>
    isMovie ? trackMovieChapter() : trackShowChapter();
  const trackStory = (action: "start" | "complete") =>
    (isMovie ? trackMovieStory : trackShowStory)({ action });

  const drawerTab = useDrawerTab({
    parse: (value) => (value === "setup" ? "setup" : "lore"),
    onChange: (tab) => (isMovie ? trackMovieTab : trackShowTab)({ tab }),
  });

  const watch = useLoreWatch(fromRune(() => ({ media, seasons })));
  const { lore: setup } = useMediaLore(
    fromRune(() => ({ slug: media.slug, type: media.type })),
  );

  const isHidingCompare = $derived(isCompareHidden(lore, realityCheck));
  const sections = $derived(
    $watch
      ? toLoreSections({
          chapters: lore.chapters,
          watch: $watch,
          isCompareHidden: isHidingCompare,
        })
      : undefined,
  );

  const isAwaitingRealityCheck = $derived(
    lore.source === "real_events" && realityCheck === undefined,
  );
  const isReady = $derived(
    sections !== undefined && $setup !== undefined && !isAwaitingRealityCheck,
  );

  const revealed = new SvelteSet<string>();

  let selectedKey = $state(page.url.searchParams.get(TOPIC_PARAM));
  let focusKey = $state<string>();
  let isStoryOpen = $state(false);
  let isFullStoryOpen = $state(false);
  let storyPlace = $state<LoreStoryPlace>();
  let listScroll = 0;
  let body = $state<HTMLElement>();

  const selected = $derived(
    sections?.ordered.find(
      (chapter) =>
        chapter.key === selectedKey &&
        (($watch && isLoreOpen(chapter, $watch)) || revealed.has(chapter.key)),
    ),
  );

  const isAvailable = (chapter: (typeof lore.chapters)[number]) =>
    revealed.has(chapter.key) || ($watch ? isLoreOpen(chapter, $watch) : false);

  const next = $derived(
    sections && selected
      ? toNextChapter({
          ordered: sections.ordered,
          key: selected.key,
          isAvailable,
        })
      : undefined,
  );

  const pictures = $derived(
    $watch ? toChapterPictures(lore, $watch) : new Map(),
  );
  const selectedPictures = $derived(
    selected ? (pictures.get(selected.key) ?? []) : [],
  );

  const nextStory = $derived(
    sections && selected
      ? toNextChapter({
          ordered: sections.ordered,
          key: selected.key,
          isAvailable: (chapter) =>
            isAvailable(chapter) &&
            !chapter.isLocked &&
            chapter.entries.length > 0,
        })
      : undefined,
  );

  const realityLink = $derived(
    isHidingCompare && lore.chapters.some(({ form }) => form === "compare")
      ? summaryDrawerNavigation().buildDrawerLink(SummaryDrawers.Sentiment, {
          [TAB_PARAM]: "reality-check",
        })
      : undefined,
  );

  const chapterCount = $derived(sections?.ordered.length ?? 0);

  const heroLabel = $derived.by(() => {
    if (!isReady) return undefined;

    if (selected) {
      return toFormLabel(selected.form) ?? toEntriesLabel(selected.entryCount);
    }

    return chapterCount === 0
      ? m.text_lore_what_to_watch_for()
      : toPluralMessage(
          chapterCount,
          m.text_movie_lore_things_to_know_one,
          m.text_movie_lore_things_to_know_other,
        );
  });

  const duration = $derived.by(() => {
    if (!isReady) return undefined;
    if (selected) return toReadingTimeLabel(toChapterTexts(selected));

    return toReadingTimeLabel([
      lore.openingLine ?? "",
      ...lore.watchFor.flatMap(({ title, before }) => [title, before]),
      ...(sections?.open ?? []).flatMap(toChapterTexts),
    ]);
  });

  const scroller = () =>
    body?.closest<HTMLElement>(".trakt-drawer-content") ?? undefined;

  async function scrollTo(top: number) {
    await tick();
    const element = scroller();
    if (element) element.scrollTop = top;
  }

  function setSelectedKey(key: string | null) {
    selectedKey = key;

    const url = new URL(page.url);
    if (key) url.searchParams.set(TOPIC_PARAM, key);
    else url.searchParams.delete(TOPIC_PARAM);
    replaceDrawerUrl(url, { keepFocus: true });
  }

  function select(key: string) {
    storyPlace = undefined;
    if (!selected) listScroll = scroller()?.scrollTop ?? 0;
    setSelectedKey(key);
    trackChapter();
    scrollTo(0);
  }

  function back() {
    focusKey = storyPlace ? undefined : selectedKey ?? undefined;
    isFullStoryOpen = storyPlace !== undefined;
    setSelectedKey(null);
    scrollTo(listScroll);
  }

  function reveal(keys: ReadonlyArray<string>) {
    focusKey = keys[0];
    keys.forEach((key) => revealed.add(key));
    trackReveal();
  }

  function revealWatchFor(key: string) {
    revealed.add(key);
    trackReveal();
  }

  function openStory() {
    isStoryOpen = true;
    trackStory("start");
  }

  function readMore(chapter: LoreV2Chapter, place: LoreStoryPlace) {
    revealed.add(chapter.key);
    select(chapter.key);
    storyPlace = place;
    isFullStoryOpen = false;
  }

  function playFullStory() {
    storyPlace = undefined;
    isFullStoryOpen = true;
    trackStory("start");
  }

  async function closeFullStory() {
    isFullStoryOpen = false;
    await tick();
    body?.querySelector<HTMLElement>(".trakt-recap-hero-play button")?.focus();
  }

  function continueStory(key: string) {
    select(key);
    trackStory("start");
  }

  async function closeStory() {
    isStoryOpen = false;
    await tick();
    body?.querySelector<HTMLElement>(".lore-story-open button")?.focus();
  }

  function showAllChapters() {
    isStoryOpen = false;
    storyPlace = undefined;
    back();
  }
</script>

{#snippet leading()}
  <span class="trakt-lore-back">
    <ActionButton
      label={m.button_label_back()}
      style="ghost"
      onclick={back}
      --color-foreground="var(--shade-10)"
      --icon-button-ghost-background="color-mix(in srgb, var(--shade-940) 72%, transparent)"
    >
      <CaretLeftIcon />
    </ActionButton>
  </span>
{/snippet}

{#snippet footer()}
  {#if next}
    <div class="trakt-lore-next">
      <span class="small secondary">{m.text_lore_next()}</span>
      <Button
        label={`${m.text_lore_next()}: ${next.title}`}
        style="outline"
        color="default"
        size="small"
        text="none"
        onclick={() => select(next.key)}
      >
        {next.title}
      </Button>
    </div>
  {/if}
{/snippet}

{#snippet playStory()}
  <RecapHeroPlay
    label={m.button_text_lore_play_story()}
    onclick={playFullStory}
  />
{/snippet}

{#snippet listView()}
  {#if sections && $watch}
    <LoreChapterList
      {lore}
      {sections}
      watch={$watch}
      image={media.cover.url.medium}
      {pictures}
      {revealed}
      {focusKey}
      {realityLink}
      onSelect={select}
      onReveal={reveal}
      onRevealWatchFor={revealWatchFor}
    />
  {/if}
{/snippet}

{#snippet setupView()}
  {#if $setup}
    <MovieLoreBeforeYouWatch lore={$setup} {media} onReveal={trackReveal} />
  {/if}
{/snippet}

<Drawer
  {onClose}
  variant={isVip ? "vip" : "default"}
  headerVariant="overlay"
  headerSurface="none"
  size="large"
  leading={selected ? leading : undefined}
  footer={selected && next ? footer : undefined}
>
  <div class="trakt-lore-drawer" bind:this={body}>
    <RecapHero
      image={selectedPictures.at(0)?.url ?? media.cover.url.medium}
      heading={selected?.title ?? media.title}
      label={heroLabel}
      note={selected?.reveals === "beyond" ? m.header_lore_beyond() : undefined}
      {duration}
      action={lore.story && isReady && !selected ? playStory : undefined}
    />

    <div class="lore-drawer-body">
      {#if !isReady || !$watch}
        <LoreSkeleton />
      {:else if selected}
        {#key selected.key}
          <LoreChapterView
            chapter={selected}
            source={lore.source}
            type={media.type}
            onStory={openStory}
          />
        {/key}
      {:else if $setup && hasSetupRecap($setup)}
        <TabView
          value={drawerTab.activeTab}
          onChange={drawerTab.onTabChange}
          tabs={[
            {
              value: "lore",
              label: m.tab_text_movie_lore_lore(),
              content: listView,
            },
            {
              value: "setup",
              label: m.tab_text_lore_watch_first(),
              content: setupView,
            },
          ]}
        />
      {:else}
        {@render listView()}
      {/if}
    </div>
  </div>
</Drawer>

{#if isStoryOpen && selected}
  {#key selected.key}
    <LoreStory
      chapter={selected}
      next={nextStory}
      source={lore.source}
      image={media.cover.url.medium}
      pictures={selectedPictures}
      onComplete={() => trackStory("complete")}
      onNextChapter={continueStory}
      onAllChapters={showAllChapters}
      onClose={closeStory}
    />
  {/key}
{/if}

{#if isFullStoryOpen && lore.story && sections && $watch}
  <LoreFullStory
    story={lore.story}
    chapters={sections.ordered}
    {media}
    watch={$watch}
    {isVip}
    start={storyPlace}
    onReveal={trackReveal}
    onReadMore={readMore}
    onComplete={() => trackStory("complete")}
    onClose={closeFullStory}
  />
{/if}

<style lang="scss">
  .trakt-lore-drawer {
    display: flex;
    flex-direction: column;

    :global(.trakt-recap-hero .hero-copy) {
      padding-block-start: var(--ni-40);
    }

    .lore-drawer-body {
      display: flex;
      flex-direction: column;
      padding-block-start: var(--ni-20);

      :global(.trakt-tab-content) {
        padding: 0;
      }

      // !important: lineClamp writes these as inline styles.
      :global(.trakt-tab-trigger .ellipsis) {
        overflow: visible !important;
        line-clamp: unset !important;
        -webkit-line-clamp: unset !important;
        white-space: normal;
        overflow-wrap: anywhere;
        hyphens: auto;
      }
    }
  }

  .trakt-lore-back {
    pointer-events: auto;
    position: relative;
    z-index: 1;
    margin-inline-end: auto;

    :global(.trakt-action-button) {
      --button-size: var(--ni-44);
      min-width: var(--ni-44);
    }
  }

  .trakt-lore-next {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-xs) var(--gap-m);
    padding-inline: var(--drawer-padding);

    :global(.trakt-button) {
      height: auto;
      min-height: var(--ni-44);
      min-width: 0;
      max-width: 100%;
      margin-inline-start: auto;
    }

    :global(.trakt-button::before) {
      height: 100%;
    }

    :global(.trakt-button .button-label p) {
      overflow: visible;
      white-space: normal;
      overflow-wrap: anywhere;
      hyphens: auto;
      text-align: center;
    }
  }
</style>
