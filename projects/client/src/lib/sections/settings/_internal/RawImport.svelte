<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import NavigationGuard from "$lib/components/NavigationGuard.svelte";
  import SingleSelect from "$lib/components/select/SingleSelect.svelte";
  import TabView from "$lib/components/tabs/TabView.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useAnalytics } from "$lib/features/analytics/useAnalytics";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { InvalidateAction } from "$lib/requests/models/InvalidateAction.ts";
  import { useImportInProgress } from "$lib/stores/useImportInProgress.ts";
  import { useInvalidator } from "$lib/stores/useInvalidator";
  import { tick } from "svelte";
  import { slide } from "svelte/transition";
  import {
    type AmbiguousImportItem,
    DEFAULT_EPISODE_MATCH_MODE,
    DEFAULT_IMPORT_SOURCE,
    type EpisodeMatchMode,
    IMPORT_SOURCE_CONFIGS,
    type ImportAction,
    type ImportActionSelection,
    type ImportCounts,
    type ImportSource,
    type ImportSourceConfig,
    type ImportStatus,
    type UniversalImportItem,
  } from "../import/ImportTypes.ts";
  import { filterImportItemsByActionSelection } from "../import/filterImportItemsByActionSelection.ts";
  import { findMatchingSource } from "../import/findMatchingSource.ts";
  import { ImportFailure } from "../import/ImportFailure.ts";
  import { toImportErrorCode } from "../import/toImportErrorCode.ts";
  import { getParser } from "../import/parsers/getParser.ts";
  import { syncToTrakt } from "../import/syncToTrakt.ts";
  import type { SyncState } from "../sync/models/SyncState.ts";
  import SyncProgress from "./components/SyncProgress.svelte";
  import ImportComplete from "./import/ImportComplete.svelte";
  import ImportDropzone from "./import/ImportDropzone.svelte";
  import ImportError from "./import/ImportError.svelte";
  import ImportGuide from "./import/ImportGuide.svelte";
  import ImportSummary from "./import/ImportSummary.svelte";
  import SettingsSection from "./SettingsSection.svelte";

  function toImportSource(value: string | null): ImportSource {
    if (value && Object.hasOwn(IMPORT_SOURCE_CONFIGS, value)) {
      return value as ImportSource;
    }
    return DEFAULT_IMPORT_SOURCE;
  }

  function defaultSelectedActions(): ImportActionSelection {
    return {
      history: true,
      watchlist: true,
      ratings: true,
      list: true,
      favorites: true,
    };
  }

  const IMPORT_FILE_TYPES = ".csv,.json,.zip";

  const { importInProgress } = useImportInProgress();
  const { invalidate } = useInvalidator();
  const { record } = useAnalytics();

  let abortController: AbortController | null = null;
  let readId = 0;
  let droppedFiles: ReadonlyArray<File> = [];

  type ImportUIState = SyncState<ImportStatus> & {
    selectedSource: ImportSource;
    selectedActions: ImportActionSelection;
    episodeMatch: EpisodeMatchMode;
    parsedItems: ReadonlyArray<UniversalImportItem>;
    errorCount: number;
    unresolved: ReadonlyArray<UniversalImportItem>;
    ambiguous: ReadonlyArray<AmbiguousImportItem>;
    parseError: string | null;
    matchingSource: ImportSource | null;
    matchProcessedCount: number;
    matchTotalCount: number;
  };

  const state = $state<ImportUIState>({
    selectedSource: DEFAULT_IMPORT_SOURCE,
    selectedActions: defaultSelectedActions(),
    episodeMatch: DEFAULT_EPISODE_MATCH_MODE,
    status: "idle",
    parsedItems: [],
    processedCount: 0,
    errorCount: 0,
    unresolved: [],
    ambiguous: [],
    parseError: null,
    matchingSource: null,
    totalCount: 0,
    matchProcessedCount: 0,
    matchTotalCount: 0,
  });

  const counts = $derived<ImportCounts>({
    history: state.parsedItems.filter((i) => i.action === "history").length,
    watchlist: state.parsedItems.filter((i) => i.action === "watchlist").length,
    ratings: state.parsedItems.filter((i) => i.action === "ratings").length,
    list: state.parsedItems.filter((i) => i.action === "list").length,
    favorites: state.parsedItems.filter((i) => i.action === "favorites").length,
  });
  const selectedItems = $derived(
    filterImportItemsByActionSelection({
      items: state.parsedItems,
      selectedActions: state.selectedActions,
    }),
  );
  const selectedCounts = $derived<ImportCounts>({
    history: state.selectedActions.history ? counts.history : 0,
    watchlist: state.selectedActions.watchlist ? counts.watchlist : 0,
    ratings: state.selectedActions.ratings ? counts.ratings : 0,
    list: state.selectedActions.list ? counts.list : 0,
    favorites: state.selectedActions.favorites ? counts.favorites : 0,
  });
  const selectedTotalCount = $derived(selectedItems.length);
  const hasEpisodes = $derived(
    state.parsedItems.some((item) => item.type === "episode"),
  );

  const sourceConfig = $derived(IMPORT_SOURCE_CONFIGS[state.selectedSource]);
  const isGuideCollapsed = $derived(
    state.status !== "idle" && state.status !== "reading" &&
      state.status !== "error",
  );

  function getDropPrompt(): string {
    if (sourceConfig.accept.includes(".zip")) return m.import_drop_zip();
    if (sourceConfig.accept.includes(".json")) return m.import_drop_json();
    return m.import_drop_csv();
  }

  async function handleFiles(files: ReadonlyArray<File>) {
    const source = state.selectedSource;
    const parser = getParser(source);
    const currentReadId = ++readId;

    droppedFiles = files;
    state.parseError = null;
    state.matchingSource = null;
    state.selectedActions = defaultSelectedActions();
    state.episodeMatch = DEFAULT_EPISODE_MATCH_MODE;
    state.status = "parsing";

    try {
      const parsedItems = await parser.parse(
        files.slice(0, sourceConfig.maxFiles),
      );
      if (parsedItems.length === 0) {
        throw new ImportFailure({
          code: "nothing-to-import",
          message: m.import_error_nothing_to_import(),
        });
      }

      if (readId !== currentReadId) return;
      state.parsedItems = parsedItems;
      state.totalCount = state.parsedItems.length;
      state.status = "review";
    } catch (err) {
      const matchingSource = await findMatchingSource({
        files,
        failedSource: source,
      });

      record(AnalyticsEvent.ImportFailed, {
        source,
        error: matchingSource
          ? `wrong-source:${matchingSource}`
          : toImportErrorCode({ error: err, stage: "read" }),
      });

      if (readId !== currentReadId) return;
      state.parseError = err instanceof Error ? err.message : String(err);
      state.matchingSource = matchingSource;
      state.status = "error";
    }
  }

  async function invalidateImported(success: boolean) {
    importInProgress.next(false);

    if (success) {
      await invalidate(InvalidateAction.Watchlisted("show"));
      await invalidate(InvalidateAction.Watchlisted("movie"));
      await invalidate(InvalidateAction.MarkAsWatched("show"));
      await invalidate(InvalidateAction.MarkAsWatched("movie"));
      await invalidate(InvalidateAction.Rated("show"));
      await invalidate(InvalidateAction.Rated("movie"));
      await invalidate(InvalidateAction.Favorited("show"));
      await invalidate(InvalidateAction.Favorited("movie"));
    }
  }

  async function startImport() {
    const itemsToImport = selectedItems;
    const countsToImport = selectedCounts;
    const totalToImport = selectedTotalCount;
    if (totalToImport === 0) return;

    abortController = new AbortController();
    const startTime = Date.now();
    state.processedCount = 0;
    state.errorCount = 0;
    state.matchProcessedCount = 0;
    state.matchTotalCount = 0;
    state.status = "syncing";

    try {
      const { errorCount, unresolved, ambiguous } = await syncToTrakt(
        itemsToImport,
        {
          signal: abortController.signal,
          episodeMatch: state.episodeMatch,
          onMatchProgress: (processed, total) => {
            state.matchProcessedCount = processed;
            state.matchTotalCount = total;
            state.status = total > 0 ? "matching" : "syncing";
          },
          onProgress: (count) => {
            state.status = "syncing";
            state.processedCount = count;
          },
          onError: (message) => {
            // FIXME: properly deal with this when tackling https://github.com/trakt/trakt-web/issues/2055
            console.error(message);
          },
          onStart: () => {
            importInProgress.next(true);
          },
          onComplete: invalidateImported,
        },
      );

      const duration = Date.now() - startTime;
      const successCount = totalToImport - errorCount - unresolved.length -
        ambiguous.length;

      state.errorCount = errorCount;
      state.unresolved = unresolved;
      state.ambiguous = ambiguous;

      record(AnalyticsEvent.ImportCompleted, {
        source: state.selectedSource,
        totalItems: totalToImport,
        historyCount: countsToImport.history,
        watchlistCount: countsToImport.watchlist,
        ratingsCount: countsToImport.ratings,
        favoritesCount: countsToImport.favorites,
        successCount,
        failedCount: errorCount,
        unresolvedCount: unresolved.length,
        ambiguousCount: ambiguous.length,
        duration,
      });

      state.status = "complete";
    } catch (err) {
      state.parseError = err instanceof Error ? err.message : String(err);
      state.status = "error";

      record(AnalyticsEvent.ImportFailed, {
        source: state.selectedSource,
        error: toImportErrorCode({ error: err, stage: "sync" }),
      });
    }
  }

  async function importPicked(
    picked: UniversalImportItem[],
    skipped: UniversalImportItem[],
  ) {
    if (picked.length > 0) {
      abortController = new AbortController();
      const { errorCount, unresolved } = await syncToTrakt(picked, {
        signal: abortController.signal,
        episodeMatch: state.episodeMatch,
        onProgress: () => {},
        onError: (message) => {
          // FIXME: properly deal with this when tackling https://github.com/trakt/trakt-web/issues/2055
          console.error(message);
        },
        onStart: () => {
          importInProgress.next(true);
        },
        onComplete: invalidateImported,
      });

      state.errorCount += errorCount;
      state.unresolved = [...state.unresolved, ...unresolved];
    }

    state.unresolved = [...state.unresolved, ...skipped];
    state.ambiguous = [];
  }

  function reset() {
    abortController?.abort();
    readId += 1;
    state.status = "idle";
    state.selectedActions = defaultSelectedActions();
    state.episodeMatch = DEFAULT_EPISODE_MATCH_MODE;
    state.parsedItems = [];
    state.processedCount = 0;
    state.errorCount = 0;
    state.unresolved = [];
    state.ambiguous = [];
    state.parseError = null;
    state.matchingSource = null;
    state.matchProcessedCount = 0;
    state.matchTotalCount = 0;
  }

  $effect(() => {
    const source = toImportSource(page.url.searchParams.get("source"));
    if (state.selectedSource !== source) {
      record(AnalyticsEvent.ImportInitiated, { source });
      state.selectedSource = source;
      reset();
    }
  });

  async function onSourceChange(value: string) {
    const url = new URL(page.url);
    url.searchParams.set("source", value);
    await goto(url, { replaceState: true, noScroll: true, keepFocus: true });
  }

  async function switchSource(source: ImportSource) {
    const files = droppedFiles;
    await onSourceChange(source);
    await tick();
    await handleFiles(files);
  }

  const getTabLabel = (config: ImportSourceConfig) => {
    switch (config.id) {
      case "trakt-json":
        return m.import_source_json();
      case "trakt-csv":
        return m.import_source_csv();
      default:
        return config.name;
    }
  };

  const sourceOptions = $derived(
    Object.values(IMPORT_SOURCE_CONFIGS).map((config) => ({
      value: config.id,
      label: getTabLabel(config),
    })),
  );

  function onActionChange(action: ImportAction, isIncluded: boolean) {
    state.selectedActions = {
      ...state.selectedActions,
      [action]: isIncluded,
    };
  }

  function onMatchChange(mode: EpisodeMatchMode) {
    state.episodeMatch = mode;
  }
</script>

{#snippet importRow()}
  <NavigationGuard
    isActive={state.status === "matching" || state.status === "syncing"}
    confirmationParams={{ type: ConfirmationType.CancelImport }}
    onreset={reset}
  >
    <div class="trakt-import-row">
      <ImportGuide config={sourceConfig} collapsed={isGuideCollapsed} />
      <div class="import-body">
        {#if state.status === "parsing"}
          <p class="secondary" transition:slide={{ duration: 150, axis: "y" }}>
            {m.import_status_parsing()}
          </p>
        {:else if state.status === "idle" || state.status === "reading"}
          <ImportDropzone
            accept={IMPORT_FILE_TYPES}
            maxFiles={sourceConfig.maxFiles}
            prompt={getDropPrompt()}
            onfiles={(files) => handleFiles(Array.from(files))}
          />
        {:else if state.status === "review"}
          <ImportSummary
            {counts}
            selectedActions={state.selectedActions}
            episodeMatch={state.episodeMatch}
            showMatchToggle={hasEpisodes}
            onactionchange={onActionChange}
            onmatchchange={onMatchChange}
            onstart={startImport}
            onreset={reset}
          />
        {:else if state.status === "matching"}
          <SyncProgress
            processedCount={state.matchProcessedCount}
            totalCount={state.matchTotalCount}
            label={m.import_status_matching({
              processed: state.matchProcessedCount,
              total: state.matchTotalCount,
            })}
          />
        {:else if state.status === "syncing"}
          <SyncProgress
            processedCount={state.processedCount}
            totalCount={selectedTotalCount}
            label={m.import_status_syncing({
              processed: state.processedCount,
              total: selectedTotalCount,
            })}
          />
        {:else if state.status === "complete"}
          <ImportComplete
            config={sourceConfig}
            processedCount={state.processedCount}
            errorCount={state.errorCount}
            unresolved={state.unresolved}
            ambiguous={state.ambiguous}
            onimportpicked={importPicked}
            onreset={reset}
          />
        {:else if state.status === "error"}
          <ImportError
            config={sourceConfig}
            error={state.parseError ?? ""}
            matchingSource={state.matchingSource}
            onswitch={switchSource}
            onreset={reset}
          />
        {/if}
      </div>
    </div>
  </NavigationGuard>
{/snippet}

<SettingsSection
  title={m.header_import()}
  description={m.description_import()}
>
  <RenderFor audience="authenticated" device={["tablet-lg", "desktop"]}>
    <TabView
      value={state.selectedSource}
      tabs={Object.values(IMPORT_SOURCE_CONFIGS).map((config) => ({
        value: config.id,
        label: getTabLabel(config),
        content: importRow,
      }))}
      onChange={onSourceChange}
    />
  </RenderFor>
  <RenderFor audience="authenticated" device={["tablet-sm", "mobile"]}>
    <div class="trakt-import-source">
      <span>{m.text_source()}</span>
      <SingleSelect
        options={sourceOptions}
        value={state.selectedSource}
        placeholder={m.dropdown_label_import_source()}
        autoWidth
        onChange={onSourceChange}
      />
    </div>
    {@render importRow()}
  </RenderFor>
</SettingsSection>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .import-body {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    width: 100%;
  }

  .trakt-import-source {
    display: flex;
    gap: var(--gap-m);
    align-items: center;

    @include for-tablet-sm-and-below {
      padding-inline: var(--gap-m);
    }
  }

  .trakt-import-row {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    @include for-tablet-sm-and-below {
      padding-inline: var(--gap-m);
    }
  }
</style>
