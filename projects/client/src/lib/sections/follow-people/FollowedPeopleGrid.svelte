<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import GridList from "$lib/components/lists/grid-list/GridList.svelte";
  import { toTranslatedPosition } from "$lib/utils/formatting/string/toTranslatedPosition";
  import type { FollowedPersonWithTitle } from "./_internal/sortByNextTitle";
  import PersonFollowCard from "./PersonFollowCard.svelte";

  const { people }: { people: FollowedPersonWithTitle[] } = $props();
</script>

<div class="trakt-followed-people-grid">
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
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-followed-people-grid {
    :global(.trakt-list-items) {
      justify-content: start;
    }

    @include for-mobile {
      --width-override-card: calc(
        (100dvw - 2 * var(--layout-distance-side) - 2 * var(--gap-xs)) / 3
      );
      --height-override-card-cover: calc(var(--width-override-card) * 176 / 120);
      --height-override-card: calc(
        var(--height-override-card-cover) + var(--height-card-footer)
      );

      :global(.trakt-list-items) {
        grid-template-columns: repeat(3, var(--width-item));
        grid-column-gap: var(--gap-xs);
      }
    }
  }
</style>
