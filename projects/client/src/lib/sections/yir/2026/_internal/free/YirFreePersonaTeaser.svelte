<script lang="ts">
  import {
    type YirPersonaId,
    YirPersonaIdSchema,
  } from "$lib/requests/models/YirPersonaId.ts";
  import { onMount } from "svelte";
  import { personaAccent } from "../persona/personaAccent";
  import { personaCopy } from "../persona/personaCopy";

  const PERSONAS = YirPersonaIdSchema.options;

  let current = $state<YirPersonaId>(PERSONAS[0]);

  onMount(() => {
    current =
      PERSONAS.at(Math.floor(Math.random() * PERSONAS.length)) ?? current;
  });
</script>

<span class="trakt-yir-free-persona-teaser">
  {#each PERSONAS as id (id)}
    <span
      class="persona-spacer"
      aria-hidden="true"
      style:--name-length={personaCopy(id).name.length}
    >
      {personaCopy(id).name}
    </span>
  {/each}
  <span
    class="persona-name"
    style:--persona-accent={personaAccent(current)}
    style:--name-length={personaCopy(current).name.length}
  >
    {personaCopy(current).name}
  </span>
</span>

<style lang="scss">
  .trakt-yir-free-persona-teaser {
    display: grid;
    place-items: start center;
    width: 100%;
    container-type: inline-size;

    .persona-spacer,
    .persona-name {
      grid-area: 1 / 1;

      font-family: var(--yir-font-display);
      font-size: min(var(--ni-32), calc(190cqi / var(--name-length)));
      font-weight: 700;
      line-height: 1;
      letter-spacing: -0.02em;
      white-space: nowrap;
    }

    .persona-spacer {
      visibility: hidden;
    }

    .persona-name {
      color: var(--persona-accent);
    }
  }
</style>
