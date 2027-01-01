<script lang="ts">
  import type {
    WatchlistButtonIntl,
    WatchlistButtonMeta,
  } from "$lib/components/buttons/watchlist/WatchlistButtonIntl.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { LoreMovie } from "$lib/requests/models/LoreMovie.ts";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import { toWatchlistAddLabel } from "./_internal/toWatchlistAddLabel.ts";

  const { films }: { films: ReadonlyArray<LoreMovie> } = $props();

  const title = $derived(films.map((film) => film.title).join(", "));

  const toLabel = ({ isWatchlisted: isOnWatchlist }: WatchlistButtonMeta) =>
    isOnWatchlist
      ? m.tag_text_watchlisted()
      : toWatchlistAddLabel(films.length);

  const i18n: WatchlistButtonIntl = { label: toLabel, text: toLabel };
</script>

<WatchlistAction
  {i18n}
  style="normal"
  size="small"
  type="movie"
  media={[...films]}
  {title}
/>
