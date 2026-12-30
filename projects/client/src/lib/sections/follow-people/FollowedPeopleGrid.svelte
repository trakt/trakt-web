<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import GridList from "$lib/components/lists/grid-list/GridList.svelte";
  import { toTranslatedPosition } from "$lib/utils/formatting/string/toTranslatedPosition";
  import PeopleGrid from "./_internal/PeopleGrid.svelte";
  import type { FollowedPersonWithTitle } from "./_internal/sortByNextTitle";
  import PersonFollowCard from "./PersonFollowCard.svelte";

  const { people }: { people: FollowedPersonWithTitle[] } = $props();
</script>

<PeopleGrid>
  <GridList
    id="followed-people-grid"
    items={people}
    title={m.button_text_following()}
    --width-item="var(--width-override-card, var(--width-person-card))"
  >
    {#snippet item(followed)}
      <PersonFollowCard
        person={followed.person}
        subtitle={followed.person.knownFor
          ? toTranslatedPosition(followed.person.knownFor)
          : ""}
        source="followed-people-grid"
      />
    {/snippet}
  </GridList>
</PeopleGrid>
