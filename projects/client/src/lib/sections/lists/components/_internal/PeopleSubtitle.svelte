<script lang="ts">
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import { toShortNames } from "./toShortNames";

  const { people }: { people: ReadonlyArray<PersonSummary> } = $props();
</script>

<p
  class="trakt-card-subtitle small secondary ellipsis"
  title={people.map(({ name }) => name).join(", ")}
>
  {toShortNames(people)}
</p>
