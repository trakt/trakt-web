<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import DrawerSearchInput from "$lib/components/drawer/DrawerSearchInput.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { toShortName } from "$lib/utils/profile/toShortName";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import type { SendableTitle } from "./SendableTitle";
  import type { SendTitleDrawerProps } from "./SendTitleDrawerProps";
  import TitlePosters from "./TitlePosters.svelte";
  import { toPickLabel } from "./toPickLabel";
  import { useRatedHighly } from "./useRatedHighly";
  import { useSendTitle } from "./useSendTitle";
  import { useTitleSearch } from "./useTitleSearch";

  const {
    friend = null,
    sharedKeys = new Set(),
    source,
    onClose,
  }: SendTitleDrawerProps = $props();

  const COLUMNS = 3;
  const SUGGESTION_COUNT = 6;

  let query = $state("");
  const term = $derived(query.trim());

  const { titles: rated, isLoading: isLoadingRated } = useRatedHighly();
  const {
    results,
    isLoading: isSearching,
    isError,
  } = useTitleSearch(fromRune(() => term));
  const { sendTitle, busyKey } = useSendTitle();

  const name = $derived(friend && toShortName(friend, [friend]));
  const suggestions = $derived(
    $rated.filter(({ key }) => !sharedKeys.has(key)).slice(0, SUGGESTION_COUNT),
  );

  const pick = async (title: SendableTitle) => {
    if (friend == null) {
      onClose();
      await sendTitle({ title, friend, source });
      return;
    }

    if (await sendTitle({ title, friend, source })) onClose();
  };
</script>

{#snippet posters(titles: ReadonlyArray<SendableTitle>, isLoading: boolean)}
  <TitlePosters
    {titles}
    {isLoading}
    columns={COLUMNS}
    busyKey={$busyKey}
    toLabel={(title) => toPickLabel(title, name)}
    onPick={pick}
  />
{/snippet}

<Drawer
  title={name
    ? m.button_text_send_friend_title({ name })
    : m.header_send_find_title()}
  {onClose}
>
  <div class="trakt-send-title-drawer">
    <DrawerSearchInput
      bind:value={query}
      label={m.input_label_send_search()}
      placeholder={m.input_label_send_search()}
    />

    {#if term.length > 0}
      {#if $isError}
        <p class="secondary" role="alert">{m.text_send_search_failed()}</p>
      {:else if !$isSearching && $results.length === 0}
        <p class="secondary" role="status">{m.text_send_no_matches()}</p>
      {:else}
        {@render posters($results, $isSearching)}
      {/if}
    {:else if $isLoadingRated || suggestions.length > 0}
      <h3>{m.header_send_rated_highly()}</h3>
      {@render posters(suggestions, $isLoadingRated)}
    {:else}
      <p class="secondary">{m.text_send_search_hint()}</p>
    {/if}
  </div>
</Drawer>

<style>
  .trakt-send-title-drawer {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
    padding-block-start: var(--ni-4);
  }
</style>
