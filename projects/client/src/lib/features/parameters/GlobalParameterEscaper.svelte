<script lang="ts">
  import { iffy } from "$lib/utils/function/iffy";
  import { BehaviorSubject } from "rxjs";
  import { parameterEscapeContextAccessors } from "./_internal/parameterEscapeContextAccessors";

  const { children, enabled }: ChildrenProps & { enabled: boolean } = $props();

  iffy(() => {
    parameterEscapeContextAccessors.set(new BehaviorSubject(enabled));
  });
</script>

{@render children()}
