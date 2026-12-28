<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import DropdownGroup from "$lib/components/dropdown/DropdownGroup.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import CalendarIcon from "$lib/components/icons/CalendarIcon.svelte";
  import IconWrapper from "$lib/components/icons/IconWrapper.svelte";
  import QuestionIcon from "$lib/components/icons/QuestionIcon.svelte";
  import RenameIcon from "$lib/components/icons/RenameIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType";
  import { useConfirm } from "$lib/features/confirmation/useConfirm";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag";
  import * as m from "$lib/features/i18n/messages.ts";
  import { handledFailures } from "$lib/features/query/handledFailures.ts";
  import type { MarkAsWatchedAt } from "$lib/models/MarkAsWatchedAt";
  import { writable } from "$lib/utils/store/WritableSubject.ts";
  import { combineLatest, firstValueFrom, map } from "rxjs";
  import { onDestroy } from "svelte";
  import CheckInAction from "../../check-in/CheckInAction.svelte";
  import { useRewatching } from "../../rewatching/useRewatching.ts";
  import {
    useMarkAsWatched,
    type MarkAsWatchedStoreProps,
  } from "../useMarkAsWatched";
  import HistorySlotDrawer from "./HistorySlotDrawer.svelte";
  import { toMarkAsWatchedMetaInfo } from "./toMarkAsWatchedMetaInfo";

  const {
    onClose,
    title,
    onWatched,
    elevated = false,
    ...target
  }: {
    onClose: () => void;
    title: string;
    onWatched?: () => void;
    elevated?: boolean;
  } & MarkAsWatchedStoreProps = $props();

  const { confirm } = useConfirm();
  const { isEnabled } = useFeatureFlag();
  const { isMarkingAsWatched, markAsWatched, isWatched } = $derived(
    useMarkAsWatched(target),
  );

  // The rewatching session only applies to a single show episode.
  const rewatchingShow = $derived(
    target.type === "episode" && !Array.isArray(target.media)
      ? target.show
      : null,
  );
  const rewatching = $derived(
    rewatchingShow ? useRewatching({ show: rewatchingShow }) : null,
  );

  const confirmedAction = writable<MarkAsWatchedAt | null>(null);

  const isDestroyed = writable(false);
  onDestroy(() => {
    isDestroyed.set(true);
  });

  const autoClose = () => {
    if (!$isDestroyed) {
      onClose();
    }
  };

  const isRewatchingPromptCandidate = () => Boolean(rewatching) && $isWatched;

  const promptForRewatching = async (
    session: NonNullable<typeof rewatching>,
    show: NonNullable<typeof rewatchingShow>,
  ) => {
    const canPrompt = await firstValueFrom(
      combineLatest([
        isEnabled(FeatureFlag.Rewatching),
        session.isRewatching,
      ]).pipe(map(([isFeatureEnabled, isAlreadyRewatching]) =>
        isFeatureEnabled && !isAlreadyRewatching
      )),
    );

    if (!canPrompt) {
      return;
    }

    confirm({
      type: ConfirmationType.StartRewatching,
      title: show.title,
      onConfirm: () => session.startRewatching(),
    })();
  };

  const promptRewatchingAfterClose = (shouldPrompt: boolean) => {
    autoClose();

    if (shouldPrompt && rewatching && rewatchingShow) {
      promptForRewatching(rewatching, rewatchingShow);
    }
  };

  const handler = async (watchedAt: MarkAsWatchedAt) => {
    const wasWatched = $isWatched;
    const shouldPromptRewatching =
      watchedAt === "now" && isRewatchingPromptCandidate();

    const confirmMarkAsWatched = confirm({
      type: ConfirmationType.MarkAsWatched,
      title,
      target,
      onConfirm: async () => {
        confirmedAction.set(watchedAt);

        try {
          await markAsWatched(watchedAt);
        } catch (error) {
          confirmedAction.set(null);
          if (handledFailures.has(error)) return;
          throw error;
        }

        if (!wasWatched) {
          onWatched?.();
        }

        promptRewatchingAfterClose(shouldPromptRewatching);
      },
    });

    confirmMarkAsWatched();
  };

  const commonProps = $derived({
    disabled: $isMarkingAsWatched || Boolean($confirmedAction),
  });

  const metaInfo = $derived(toMarkAsWatchedMetaInfo(target));

  let showHistoryPicker = $state(false);

  const isSingleMedia = $derived.by(() => {
    if (Array.isArray(target.media)) {
      return false;
    }

    return target.type === "episode" || target.type === "movie";
  });
</script>

<Drawer {onClose} {title} {metaInfo} {elevated}>
  <DropdownGroup>
    {#if isSingleMedia}
      <CheckInAction
        {...target}
        {title}
        style="dropdown-item"
        variant="primary"
        disabled={commonProps.disabled}
        onCheckIn={() =>
          promptRewatchingAfterClose(isRewatchingPromptCandidate())}
      />
    {/if}

    <DropdownItem
      onclick={() => handler("now")}
      label={m.button_label_mark_as_watched_now()}
      {...commonProps}
    >
      {m.button_text_mark_as_watched_now()}
      {#snippet icon()}
        <IconWrapper isLoading={$confirmedAction === "now"}>
          <TrackIcon state={$isWatched ? "watched" : "unwatched"} />
        </IconWrapper>
      {/snippet}
    </DropdownItem>

    <DropdownItem
      onclick={() => handler("released")}
      label={m.button_label_mark_as_watched_release_date()}
      {...commonProps}
    >
      {m.button_text_mark_as_watched_release_date()}
      {#snippet icon()}
        <IconWrapper isLoading={$confirmedAction === "released"}>
          <CalendarIcon />
        </IconWrapper>
      {/snippet}
    </DropdownItem>

    <DropdownItem
      onclick={() => (showHistoryPicker = true)}
      label={m.button_label_mark_as_watched_other_date()}
      {...commonProps}
    >
      {m.button_text_mark_as_watched_other_date()}
      {#snippet icon()}
        <IconWrapper isLoading={$confirmedAction instanceof Date}>
          <RenameIcon />
        </IconWrapper>
      {/snippet}
    </DropdownItem>

    <DropdownItem
      onclick={() => handler("unknown")}
      label={m.button_label_mark_as_watched_unknown_date()}
      {...commonProps}
    >
      {m.button_text_mark_as_watched_unknown_date()}
      {#snippet icon()}
        <IconWrapper isLoading={$confirmedAction === "unknown"}>
          <QuestionIcon />
        </IconWrapper>
      {/snippet}
    </DropdownItem>
  </DropdownGroup>
</Drawer>

{#if showHistoryPicker}
  <HistorySlotDrawer
    {elevated}
    onClose={() => (showHistoryPicker = false)}
    {title}
    {metaInfo}
    onConfirm={(date) => {
      handler(date);
      showHistoryPicker = false;
    }}
  />
{/if}
