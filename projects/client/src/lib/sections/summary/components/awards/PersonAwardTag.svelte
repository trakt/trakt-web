<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import AwardTag from "./_internal/AwardTag.svelte";
  import { toAwardName } from "./_internal/toAwardName.ts";
  import type { PersonAwardWin } from "./models/PersonAwardWin.ts";

  const {
    win,
    variant = "cover",
  }: { win: PersonAwardWin; variant?: "cover" | "inline" } = $props();

  /* The headline win, counted when it repeats: "Oscar", "2 Oscars". */
  const label = $derived.by(() => {
    const ceremony = win.wins.at(0)?.ceremony;
    if (!ceremony) return undefined;

    const count = win.wins.filter((entry) => entry.ceremony === ceremony)
      .length;
    const award = toAwardName({ ceremony, count });
    return count === 1 ? award : m.text_award_count({ count, award });
  });
</script>

<AwardTag won {label} {variant} />
