<script lang="ts">
  import { untrack } from "svelte";
  import DefineContextChild from "./_internal/DefineContextChild.svelte";
  import { testContext } from "./_internal/testContext.ts";

  const { mode }: { mode: "find" | "provide" | "nested" } = $props();

  if (untrack(() => mode) === "nested") {
    testContext.set("ancestor");
  }
</script>

<DefineContextChild mode={mode === "nested" ? "provide" : mode} />
