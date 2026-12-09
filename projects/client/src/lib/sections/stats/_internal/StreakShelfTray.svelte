<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { getIntlLocale, languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { StreakShelfTrayProps } from "./StreakShelfTrayProps.ts";

  const { day, isPerfectWeek, onOpenItem }: StreakShelfTrayProps = $props();

  const dayName = $derived(
    new Intl.DateTimeFormat(getIntlLocale(languageTag()), {
      weekday: "long",
    }).format(day.date),
  );
  const watchedText = $derived(
    m.text_streak_watched_count({ count: String(day.count) }),
  );
  const openHistory = m.text_streak_tip_open_history();
</script>

<div class="trakt-streak-shelf-tray">
  <div class="tray-head">
    <span class="tray-day">{dayName}</span>
    <span class="tray-count">{watchedText}</span>
  </div>

  <div class="tray-row">
    {#each day.items as item, index (item.key)}
      <span class="tray-poster" class:is-latest={isPerfectWeek && index === 0}>
        <Link
          href={item.href}
          label={`${item.title} · ${openHistory}`}
          color="inherit"
          onclick={onOpenItem}
        >
          <CrossOriginImage
            src={item.poster}
            alt={item.title}
            animate={false}
          />
        </Link>
      </span>
    {/each}
  </div>
</div>

<style lang="scss">
  .trakt-streak-shelf-tray {
    display: flex;
    flex-direction: column;
    gap: var(--ni-10);

    padding-top: var(--ni-12);
    box-shadow: inset 0 var(--ni-1) 0
      color-mix(in srgb, var(--color-foreground) 6%, transparent);
  }

  .tray-head {
    display: flex;
    align-items: baseline;
    gap: var(--ni-8);
  }

  .tray-day {
    font-size: var(--font-size-text);
    line-height: var(--ni-20);
    font-weight: 700;
    color: var(--color-text-primary);
  }

  .tray-count {
    font-size: var(--font-size-text-small);
    line-height: var(--ni-16);
    color: var(--color-text-secondary);
  }

  .tray-row {
    display: flex;
    gap: var(--ni-8);

    overflow-x: auto;
    scrollbar-width: none;

    margin-inline: calc(-1 * var(--ni-14));
    padding-inline: var(--ni-14);
    padding-bottom: var(--ni-2);
  }

  .tray-poster {
    flex: none;
    width: var(--ni-72);
    height: calc(108 * var(--ni-1));
    border-radius: var(--border-radius-m);
    overflow: hidden;
    background-color: color-mix(
      in srgb,
      var(--color-foreground) 8%,
      transparent
    );
    box-shadow: 0 var(--ni-6) var(--ni-14)
      color-mix(in srgb, var(--color-shadow) 40%, transparent);

    &.is-latest {
      outline: var(--ni-2) solid var(--shade-10);
    }

    :global(.trakt-link) {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: inherit;
    }

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
</style>
