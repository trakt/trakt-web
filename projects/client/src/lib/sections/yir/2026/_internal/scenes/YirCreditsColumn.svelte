<script lang="ts">
  import { untrack } from "svelte";
  import { yirBeats } from "../persona/yirBeats";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import MovieIcon from "$lib/components/icons/MovieIcon.svelte";
  import ShowIcon from "$lib/components/icons/ShowIcon.svelte";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { YirPeopleType, YirPerson } from "$lib/requests/models/YirPerson";
  import { PLACEHOLDERS } from "$lib/utils/assets";
  import { DEFAULT_AVATAR } from "$lib/utils/constants";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { useYirPeople } from "$lib/sections/yir/_internal/useYirPeople";
  import { cubicOut } from "svelte/easing";
  import { slide } from "svelte/transition";
  import { yirSceneMemory } from "./yirSceneMemory";

  const {
    slug,
    year,
    type,
    role,
  }: {
    slug: string;
    year: number;
    type: YirPeopleType;
    role: string;
  } = $props();

  const { people } = $derived(useYirPeople({ slug, year, type }));

  const memoryKey = untrack(() => `credits-${type}`);
  let openId = $state<number | null>(yirSceneMemory.read(memoryKey));
  const toggle = (id: number) => {
    openId = openId === id ? null : id;
    yirSceneMemory.write(memoryKey, openId);
  };

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  const headshot = (person: YirPerson) =>
    !person.headshot.url.thumb || PLACEHOLDERS.includes(person.headshot.url.thumb)
      ? DEFAULT_AVATAR
      : person.headshot.url.thumb;

  const count = ({ count: { movies, shows } }: YirPerson) => {
    const moviesLabel = m.yir_2024_people_movie_count({ count: movies });
    const showsLabel = m.yir_2024_people_show_count({ count: shows });

    if (shows === 0) return moviesLabel;
    if (movies === 0) return showsLabel;

    return m.yir_2026_people_movies_and_shows({
      movies: moviesLabel,
      shows: showsLabel,
    });
  };
</script>

{#if ($people?.length ?? 0) > 0}
  <div class="yir-credits-column" data-reveal>
    <span class="yir-credits-role">{role}</span>
    <ol>
      {#each ($people ?? []).slice(0, 5) as person, position (person.id)}
        <li class:is-lead={position === 0} style:--i={position}>
          <button
            class="yir-credits-toggle"
            type="button"
            class:is-open={openId === person.id}
            aria-expanded={openId === person.id}
            disabled={person.titles.length === 0}
            onclick={() => toggle(person.id)}
          >
              <span class="yir-credits-avatar">
                <CrossOriginImage src={headshot(person)} alt="" />
              </span>
              <span class="yir-credits-copy">
                <span class="yir-credits-name">{person.name}</span>
                <span class="yir-credits-count">{count(person)}</span>
              </span>
              {#if person.titles.length > 0}
                <span class="yir-credits-caret" aria-hidden="true"><CaretRightIcon /></span>
              {/if}
          </button>
          {#if openId === person.id}
            <div
              class="yir-credits-titles"
              transition:slide={{ duration: $isReducedMotion ? 0 : yirBeats(3.2), easing: cubicOut }}
            >
              <Link href={UrlBuilder.people(person.slug)} color="inherit">
                <b data-hover-line>{person.name}</b>
              </Link>
              <span>{m.yir_2024_people_seen_in()}</span>
              <ul>
                {#each person.titles as title (title.key)}
                  <li class="yir-credits-title">
                    <Link href={UrlBuilder.media(title.type, String(title.traktId))} color="inherit">
                      <span
                        class="yir-credits-title-icon"
                        role="img"
                        aria-label={title.type === "movie" ? m.yir_unit_movie() : m.yir_unit_show()}
                      >
                        {#if title.type === "movie"}
                          <MovieIcon />
                        {:else}
                          <ShowIcon />
                        {/if}
                      </span>
                      <span data-hover-line>{title.title}</span>
                    </Link>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
        </li>
      {/each}
    </ol>
  </div>
{/if}

<style lang="scss">
  .yir-credits-column {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);
    min-width: 0;

    ol {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    > ol > li {
      border-bottom: var(--ni-1) solid var(--color-yir-separator);
    }
  }

  .yir-credits-role {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);
  }

  .yir-credits-toggle {
    width: 100%;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--ni-12);
    padding-block: var(--ni-12);
    cursor: pointer;
    list-style: none;
    -webkit-tap-highlight-color: transparent;
    border-radius: var(--border-radius-s);
    outline: none;

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-yir-accent);
      outline-offset: var(--ni-4);
    }

    &:disabled {
      cursor: default;
    }
  }

  .yir-credits-avatar {
    width: var(--ni-48);
    height: var(--ni-48);
    border-radius: 50%;
    overflow: hidden;
    background: var(--color-yir-surface-chip);

    :global(img) {
      width: 100%;
      height: 100%;
      object-fit: cover;
      filter: grayscale(1) contrast(1.1);
      transition: filter var(--transition-increment);
    }
  }

  .is-lead .yir-credits-avatar {
    width: var(--ni-72);
    height: var(--ni-72);
    box-shadow: 0 0 0 var(--ni-2) var(--color-yir-accent);

    :global(img) {
      filter: none;
    }
  }

  .is-open .yir-credits-avatar :global(img),
  .yir-credits-toggle:hover .yir-credits-avatar :global(img) {
    filter: none;
  }

  .yir-credits-copy {
    --name-size: var(--ni-20);
    --name-line-height: 1.15;
    --count-line-height: 1.2;

    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--ni-4);
    min-width: 0;
    min-height: calc(
      2 * var(--name-line-height) * var(--name-size) + var(--ni-4) +
        var(--count-line-height) * var(--font-size-tag)
    );
  }

  .is-lead .yir-credits-copy {
    --name-size: clamp(var(--ni-20), 8cqi, var(--ni-36));
  }

  .yir-credits-name {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
    font-family: var(--yir-font-display);
    font-size: var(--name-size);
    line-height: var(--name-line-height);
    overflow-wrap: break-word;
  }

  .is-lead .yir-credits-name {
    color: var(--color-yir-text-accent);
  }

  .yir-credits-count {
    line-height: var(--count-line-height);
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
  }

  .yir-credits-caret {
    display: grid;
    place-items: center;
    color: var(--color-yir-text-muted);
    transition:
      transform calc(var(--yir-beat) * 3.2) var(--yir-ease),
      color var(--yir-t-quick) ease;

    :global([dir="rtl"]) & {
      transform: scaleX(-1);
    }
  }

  .is-open .yir-credits-caret {
    transform: rotate(90deg);
    color: var(--color-yir-accent);
  }

  .yir-credits-titles {
    display: flex;
    flex-direction: column;
    gap: var(--ni-6);
    padding: 0 0 var(--ni-16) calc(var(--ni-48) + var(--ni-12));
    color: var(--color-yir-text-secondary);

    span {
      font-family: var(--yir-font-mono);
      font-size: var(--font-size-tag);
      text-transform: uppercase;
      color: var(--color-yir-text-muted);
    }

    ul {
      display: flex;
      flex-direction: column;
      gap: var(--ni-4);
      margin: 0;
      padding: 0;
      list-style: none;
    }
  }

  .yir-credits-title :global(.trakt-link) {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-6);
  }

  .yir-credits-title-icon {
    flex: none;
    display: inline-flex;

    :global(svg) {
      width: var(--ni-14);
      height: var(--ni-14);
    }
  }

  .yir-credits-column > ol > li {
    transition:
      opacity calc(var(--yir-beat) * 6) ease,
      translate var(--yir-t-reveal) var(--yir-ease);
    transition-delay: calc(var(--i) * var(--yir-beat) * 0.9 + var(--yir-beat) * 2.5);
  }

  :global(.trakt-yir-scene:not(.is-in)) .yir-credits-column > ol > li {
    opacity: 0;
    translate: 0 var(--ni-16);
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-credits-column > ol > li,
    :global(.trakt-yir-scene:not(.is-in)) .yir-credits-column > ol > li {
      opacity: 1;
      translate: none;
      transition: none;
    }
  }
</style>
