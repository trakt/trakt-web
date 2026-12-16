<script lang="ts">
  import { browser } from "$app/environment";
  import { onDestroy } from "svelte";
  import { pauseSeasonalTheme } from "../_internal/pauseSeasonalTheme.ts";

  if (browser) onDestroy(pauseSeasonalTheme());
</script>
