<script lang="ts">
  import LaurelIcon from "$lib/components/icons/LaurelIcon.svelte";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import * as m from "$lib/features/i18n/messages";

  const {
    won,
    variant = "cover",
    label,
  }: {
    won: boolean | null;
    /** pill: one fixed width for every state, so the text after it lines up. */
    variant?: "cover" | "inline" | "pill";
    /** Names the award instead of the outcome, e.g. "Oscar" for a winner. */
    label?: string;
  } = $props();

  const state = $derived(
    won === true ? "won" : won === null ? "pending" : "nominee",
  );

  const text = $derived.by(() => {
    if (label) return label;
    switch (state) {
      case "won":
        return variant === "pill"
          ? m.tag_text_award_winner()
          : m.tag_text_award_won();
      case "pending":
        return m.tag_text_award_pending();
      case "nominee":
        return m.tag_text_award_nominee();
    }
  });
</script>

{#snippet icon()}
  <LaurelIcon />
{/snippet}

{#if variant === "cover"}
  <span class="trakt-award-cover-tag" data-state={state}>
    <StemTag {text} icon={won ? icon : undefined} />
  </span>
{:else if variant === "pill"}
  <span class="trakt-award-pill-tag" data-state={state}>
    <span class="pill-text small bold uppercase">{text}</span>
  </span>
{:else}
  <span class="trakt-award-inline-tag" data-state={state}>
    {#if won}
      <LaurelIcon />
    {/if}
    <span class="tag bold uppercase">{text}</span>
  </span>
{/if}

<style lang="scss">
  .trakt-award-cover-tag {
    display: contents;

    --color-foreground-stem-tag: var(--color-foreground-award-tag-nominee);

    &[data-state="won"] {
      --color-foreground-stem-tag: var(--color-foreground-award-tag-won);
    }
  }

  .trakt-award-inline-tag {
    display: inline-flex;
    align-items: center;
    justify-self: start;
    gap: var(--gap-xxs);

    width: max-content;
    height: var(--ni-20);
    padding-inline: var(--ni-8);

    border-radius: var(--border-radius-pill);
    background: var(--color-award-tag-background);
    box-shadow: inset 0 0 0 var(--ni-1) var(--color-award-tag-ring);
    color: var(--color-text-secondary);

    font-size: var(--font-size-tag);
    letter-spacing: 0.03em;
    white-space: nowrap;

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }

    &[data-state="won"] {
      background: var(--color-award-gold-soft);
      box-shadow: inset 0 0 0 var(--ni-1) var(--color-award-tag-won-ring);
      color: var(--color-award-gold-text);
    }
  }

  .trakt-award-pill-tag {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;

    width: calc(var(--ni-88) + var(--ni-4));
    height: calc(var(--ni-24) + var(--ni-2));
    box-sizing: border-box;

    border-radius: var(--border-radius-pill);
    box-shadow: inset 0 0 0 var(--border-thickness-xs)
      var(--color-award-pill-ring);
    color: var(--color-text-secondary);

    .pill-text {
      color: inherit;
      letter-spacing: 0.06em;
      white-space: nowrap;
    }

    &[data-state="won"] {
      background: var(--color-award-gold);
      box-shadow: none;
      color: var(--color-award-gold-ink);
    }
  }
</style>
