<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import DateTimePicker from "$lib/components/date-time/DateTimePicker.svelte";
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import PaginatedList from "$lib/components/lists/PaginatedList.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { m } from "$lib/features/i18n/messages";
  import ShadowScroller from "$lib/sections/components/ShadowScroller.svelte";
  import { useRecentlyWatchedList } from "$lib/sections/lists/stores/useRecentlyWatchedList";
  import { MIN_DATE } from "$lib/utils/constants";
  import HistorySlotPicker from "./HistorySlotPicker.svelte";

  type HistorySlotDrawerProps = {
    onClose: () => void;
    title: string;
    metaInfo?: string;
    onConfirm: (watchedAt: Date) => void;
    elevated?: boolean;
    confirm?: { text: string; label: string };
  };

  const {
    onClose,
    title,
    metaInfo,
    onConfirm,
    elevated = false,
    confirm,
  }: HistorySlotDrawerProps = $props();

  const now = new Date();
  let selectedDate = $state<Date | undefined>(undefined);

  const { history } = useUser();
  const hasHistory = $derived.by(() => {
    if (!$history) return false;
    return $history.shows.size > 0 || $history.movies.size > 0;
  });

  let isOpen = $state(false);
</script>

<Drawer
  {onClose}
  {title}
  {metaInfo}
  {elevated}
  size={hasHistory ? "large" : "auto"}
  onOpened={() => (isOpen = true)}
>
  <div class="trakt-history-slot-drawer-content">
    <div class="picker-wrapper">
      <DateTimePicker
        value={selectedDate}
        disabled={!selectedDate && hasHistory}
        minDate={MIN_DATE}
        maxDate={now}
        onChange={(date) => (selectedDate = date)}
        label={m.date_time_label_watched({ title })}
      />
      <div class="picker-footer">
        <Button
          size="small"
          color="default"
          label={m.button_text_cancel()}
          onclick={onClose}
        >
          {m.button_text_cancel()}
        </Button>
        <Button
          size="small"
          variant="primary"
          color="purple"
          label={confirm?.label ?? m.button_label_mark_as_watched({ title })}
          disabled={!selectedDate}
          onclick={() => {
            if (!selectedDate) return;
            onConfirm(selectedDate);
          }}
        >
          {confirm?.text ?? m.button_text_mark_as_watched()}
        </Button>
      </div>
    </div>

    {#if hasHistory && isOpen}
      <p class="italic secondary">
        {m.text_pick_history_slot({ title })}
      </p>

      <ShadowScroller>
        <PaginatedList
          type={"media" as const}
          target="parent"
          useList={useRecentlyWatchedList}
        >
          {#snippet items(items)}
            <HistorySlotPicker
              list={items}
              {selectedDate}
              onSelect={(date) => (selectedDate = date)}
              {title}
            />
          {/snippet}
        </PaginatedList>
      </ShadowScroller>
    {/if}
  </div>
</Drawer>

<style>
  .trakt-history-slot-drawer-content {
    display: flex;
    flex-direction: column;
    height: 100%;
    max-height: inherit;
    overflow: hidden;

    gap: var(--gap-m);

    :global(.trakt-paginated-list) {
      display: flex;
      flex-direction: column;
    }
  }

  .picker-wrapper {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
    flex-shrink: 0;

    padding: var(--ni-4);
  }

  .picker-footer {
    display: flex;
    gap: var(--gap-s);

    :global(> *) {
      flex: 1;
    }
  }
</style>
