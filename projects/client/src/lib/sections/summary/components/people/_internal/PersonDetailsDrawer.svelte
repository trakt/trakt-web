<script lang="ts">
  import FadeInDrawer from "$lib/components/drawer/FadeInDrawer.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import InlineMarkdown from "$lib/sections/components/markdown/InlineMarkdown.svelte";
  import { toTranslatedPosition } from "$lib/utils/formatting/string/toTranslatedPosition";
  import SummaryHeaderFacts from "../../header-kit/SummaryHeaderFacts.svelte";
  import type { SummaryHeaderFact } from "../../header-kit/SummaryHeaderFact.ts";
  import { mapToPersonFacts } from "./mapToPersonFacts.ts";

  /*
    Everything the header's meta line abbreviates: the whole biography, then
    the person's facts with their labels, birthplace included.
  */
  const { person, onClose }: { person: PersonSummary; onClose: () => void } =
    $props();

  const toFact = (
    key: string,
    label: string,
    value?: string | null,
  ): SummaryHeaderFact[] =>
    value ? [{ key, label, value, inlineValue: value }] : [];

  const facts = $derived([
    ...mapToPersonFacts({ person, now: new Date() }),
    ...toFact("birthplace", m.header_birthplace(), person.birthplace),
    ...toFact(
      "known-for",
      m.header_strip_known_for(),
      person.knownFor ? toTranslatedPosition(person.knownFor) : null,
    ),
  ]);
</script>

{#snippet info()}
  {#if person.biography}
    <p class="details-biography">
      <InlineMarkdown text={person.biography} />
    </p>
  {/if}

  <SummaryHeaderFacts {facts} />
{/snippet}

<FadeInDrawer {onClose} title={m.header_details()} size="auto">
  <div class="trakt-person-details-drawer">
    {@render info()}
  </div>
</FadeInDrawer>

<style lang="scss">
  .trakt-person-details-drawer {
    display: flex;
    flex-direction: column;
    gap: var(--ni-20);

    /* The redesigned drawers' shared supplemental inset. */
    padding: var(--gap-xs) var(--gap-s) var(--gap-s);
  }

  .details-biography {
    margin: 0;

    color: var(--color-text-secondary);
    font-size: var(--font-size-text);
    line-height: 1.6;

    :global(span) {
      font-size: inherit;
    }
  }
</style>
