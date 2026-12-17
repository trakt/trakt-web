<script lang="ts">
  import { browser } from "$app/environment";
  import { onDestroy } from "svelte";
  import { quietToasts } from "./_internal/quietToasts.ts";

  if (browser) onDestroy(quietToasts());
</script>
