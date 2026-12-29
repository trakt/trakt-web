<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import SearchIcon from "$lib/components/icons/SearchIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { toShortName } from "$lib/utils/profile/toShortName";
  import type { SendStarterProps } from "./SendStarterProps";
  import SendTitleDrawer from "./SendTitleDrawer.svelte";
  import TitlePosters from "./TitlePosters.svelte";
  import { toPickLabel } from "./toPickLabel";
  import { useRatedHighly } from "./useRatedHighly";
  import { useSendTitle } from "./useSendTitle";

  const {
    title,
    description,
    descriptionWithoutRatings = description,
    friend = null,
    source,
  }: SendStarterProps = $props();

  const isSplit = useMedia(WellKnownMediaQuery.desktop);
  const { titles, isLoading } = useRatedHighly();
  const { sendTitle, busyKey } = useSendTitle();

  let isFinding = $state(false);

  const columns = $derived($isSplit ? 5 : 3);
  const suggestions = $derived($titles.slice(0, columns));
  const hasSuggestions = $derived($isLoading || suggestions.length > 0);
  const name = $derived(friend && toShortName(friend, [friend]));
  const findText = $derived(
    hasSuggestions
      ? m.button_text_send_find_another()
      : m.button_text_send_find_title(),
  );
</script>

<section class="trakt-send-starter">
  <div class="starter-intro">
    <h2>{title}</h2>
    <p class="secondary">
      {hasSuggestions ? description : descriptionWithoutRatings}
    </p>
  </div>

  {#if hasSuggestions}
    <TitlePosters
      titles={suggestions}
      isLoading={$isLoading}
      {columns}
      busyKey={$busyKey}
      toLabel={(pick) => toPickLabel(pick, name)}
      onPick={(pick) => sendTitle({ title: pick, friend, source })}
    />
  {/if}

  {#if friend == null}
    <div class="starter-find">
      <Button
        label={findText}
        color="purple"
        style="outline"
        size="small"
        text="none"
        onclick={() => (isFinding = true)}
      >
        {findText}
        {#snippet icon()}<SearchIcon />{/snippet}
      </Button>
    </div>
  {/if}
</section>

{#if isFinding}
  <SendTitleDrawer {source} onClose={() => (isFinding = false)} />
{/if}

<style>
  .trakt-send-starter {
    display: flex;
    flex-direction: column;
    gap: var(--gap-l);

    .starter-intro {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
    }

    .starter-find {
      display: flex;
    }
  }
</style>
