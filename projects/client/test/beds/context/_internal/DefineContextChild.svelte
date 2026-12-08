<script lang="ts">
  import { untrack } from "svelte";
  import { testContext } from "./testContext.ts";

  const { mode }: { mode: "find" | "provide" } = $props();

  const value = untrack(() =>
    mode === "find"
      ? (testContext.find() ?? "missing")
      : testContext.provide(() => "created"),
  );
</script>

<span data-testid="value">{value}</span>
