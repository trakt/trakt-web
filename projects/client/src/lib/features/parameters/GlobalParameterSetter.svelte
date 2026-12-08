<script lang="ts">
  import { iffy } from "$lib/utils/function/iffy";
  import { BehaviorSubject } from "rxjs";
  import { parameterSetterContextAccessors } from "./_internal/parameterSetterContextAccessors";
  import { useParameters } from "./useParameters";

  useParameters();

  const { children, parameter }: ChildrenProps & { parameter: string } =
    $props();

  iffy(() => {
    parameterSetterContextAccessors.set(new BehaviorSubject(parameter));
  });
</script>

{@render children()}
