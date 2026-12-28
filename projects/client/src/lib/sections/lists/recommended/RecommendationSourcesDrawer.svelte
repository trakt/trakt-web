<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import FavoriteIcon from "$lib/components/icons/FavoriteIcon.svelte";
  import ProfileIcon from "$lib/components/icons/ProfileIcon.svelte";
  import SparkleIcon from "$lib/components/icons/SparkleIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import * as m from "$lib/features/i18n/messages.ts";
  import UpsellCta from "$lib/features/upsell/UpsellCta.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import FollowPersonTag from "$lib/sections/follow-people/FollowPersonTag.svelte";
  import { createBulkIntlOverlay } from "$lib/features/intl-overlay/createBulkIntlOverlay.ts";
  import type { RecommendationPeopleReason } from "$lib/requests/models/RecommendationPeopleReason.ts";
  import type { RecommendationSource } from "$lib/requests/models/RecommendationSource.ts";
  import DefaultMediaItem from "../components/DefaultMediaItem.svelte";
  import { toTranslatedSubgenre } from "$lib/utils/formatting/string/toTranslatedSubgenre.ts";
  import { of } from "rxjs";
  import RecommendationSourceItem from "./RecommendationSourceItem.svelte";
  import { peopleReasonTargets } from "./peopleReasonTargets.ts";

  type SubgenreGroup = {
    key: string;
    labels: string[];
    sources: RecommendationSource[];
  };

  type RecommendationSourcesDrawerProps = {
    sources: RecommendationSource[];
    people?: RecommendationPeopleReason[];
    isLoading?: boolean;
    title: string;
    onClose: () => void;
  };

  const {
    sources,
    people = [],
    isLoading = false,
    title,
    onClose,
  }: RecommendationSourcesDrawerProps = $props();

  const peopleIntl = createBulkIntlOverlay<RecommendationPeopleReason>({
    getTargets: peopleReasonTargets,
  });
  const localizedPeople = $derived(of(people).pipe(peopleIntl.operator));

  const ROLE_LINES = {
    directing: [
      m.text_recommendation_person_watched_directing_one,
      m.text_recommendation_person_watched_directing_other,
    ],
    directing_acting: [
      m.text_recommendation_person_watched_directing_acting_one,
      m.text_recommendation_person_watched_directing_acting_other,
    ],
    making: [
      m.text_recommendation_person_watched_making_one,
      m.text_recommendation_person_watched_making_other,
    ],
    making_acting: [
      m.text_recommendation_person_watched_making_acting_one,
      m.text_recommendation_person_watched_making_acting_other,
    ],
    acting: [
      m.text_recommendation_person_watched_acting_one,
      m.text_recommendation_person_watched_acting_other,
    ],
  };

  const toRoleKey = (
    roles: RecommendationPeopleReason["watchedRoles"],
  ): keyof typeof ROLE_LINES => {
    const acted = roles.includes("acting");
    if (roles.includes("directing")) return acted ? "directing_acting" : "directing";
    if (roles.includes("making")) return acted ? "making_acting" : "making";
    return "acting";
  };

  const toRoleLine = ({
    watchedRoles,
    watchedCount: count,
  }: RecommendationPeopleReason) => {
    const [one, other] = ROLE_LINES[toRoleKey(watchedRoles)];
    return count === 1 ? one({ count }) : other({ count });
  };

  const activitySources = $derived(
    sources.filter((s) => s.type === "activity"),
  );
  const favoriteSources = $derived(
    sources.filter((s) => s.type === "favorite"),
  );

  const subgenreSources = $derived.by(() => [
    ...sources
      .reduce((groups, source) => {
        if (source.type !== "subgenre") return groups;
        const key = source.subgenres.map((s) => s.slug).join(",");
        const existing = groups.get(key);
        groups.set(key, {
          key,
          labels: source.subgenres.map((s) => s.name),
          sources: [...(existing?.sources ?? []), source],
        });
        return groups;
      }, new Map<string, SubgenreGroup>())
      .values(),
  ]);
</script>

{#snippet sectionHeader(
  label: string,
  type: "people" | "activity" | "favorite" | "subgenre",
)}
  <div class="recommendation-sources-section-header" data-type={type}>
    <div class="recommendation-sources-section-icon">
      {#if type === "people"}
        <ProfileIcon />
      {:else if type === "activity"}
        <TrackIcon />
      {:else if type === "favorite"}
        <FavoriteIcon />
      {:else}
        <SparkleIcon />
      {/if}
    </div>
    <span class="capitalize bold">{label}</span>
  </div>
{/snippet}

<Drawer
  {onClose}
  {title}
  size="large"
  metaInfo={m.drawer_title_recommendation_sources()}
>
  <div class="trakt-recommendation-sources-drawer">
    {#if isLoading}
      <div class="recommendation-sources-loading">
        <LoadingIndicator size="large" />
      </div>
    {:else if sources.length === 0 && people.length === 0}
      <p class="secondary">{m.text_recommendation_no_reasons()}</p>
    {/if}
    {#each $localizedPeople.length > 0 ? $localizedPeople : people as reason (reason.person.id)}
      <div class="recommendation-sources-section">
        {@render sectionHeader(
          m.list_title_recommendation_sources_people(),
          "people",
        )}
        <div class="recommendation-sources-person">
          <img
            class="recommendation-sources-person-headshot"
            src={reason.person.headshot.url.thumb}
            alt={m.image_alt_person_headshot({ person: reason.person.name })}
          />
          <div class="recommendation-sources-person-copy">
            <span class="bold">{reason.person.name}</span>
            <span class="secondary small">{toRoleLine(reason)}</span>
          </div>
          <RenderForFeature flag={FeatureFlag.FollowCastCrew}>
            {#snippet enabled()}
              <FollowPersonTag
                person={reason.person}
                source="recommendation-reasons"
              />
            {/snippet}
          </RenderForFeature>
        </div>
        {#if reason.titles.length > 0}
          <div class="recommendation-sources-items">
            {#each reason.titles as title (title.media.key)}
              <div class="trakt-recommendation-source-item">
                <DefaultMediaItem
                  type={title.mediaType}
                  media={title.media}
                  style="cover"
                  source="recommendation-source"
                  mode="standalone"
                />
              </div>
            {/each}
            {#if reason.watchedCount > reason.titles.length}
              <div class="recommendation-sources-more">
                {m.text_recommendation_person_more_titles({
                  count: reason.watchedCount - reason.titles.length,
                })}
              </div>
            {/if}
          </div>
        {/if}
      </div>
    {/each}

    {#if activitySources.length > 0}
      <div class="recommendation-sources-section">
        {@render sectionHeader(
          m.list_title_recommendation_sources_activity(),
          "activity",
        )}
        <div class="recommendation-sources-items">
          {#each activitySources as source (source.media.key)}
            <RecommendationSourceItem {source} />
          {/each}
        </div>
      </div>
    {/if}

    {#if favoriteSources.length > 0}
      <div class="recommendation-sources-section">
        {@render sectionHeader(
          m.list_title_recommendation_sources_favorite(),
          "favorite",
        )}
        <div class="recommendation-sources-items">
          {#each favoriteSources as source (source.media.key)}
            <RecommendationSourceItem {source} />
          {/each}
        </div>
      </div>
    {/if}

    {#if subgenreSources.length > 0}
      <div class="recommendation-sources-section">
        {@render sectionHeader(
          m.list_title_recommendation_sources_subgenre(),
          "subgenre",
        )}
        <div class="recommendation-sources-subgenre-groups">
          {#each subgenreSources as group (group.key)}
            <div class="recommendation-sources-subgenre-group">
              <div class="recommendation-sources-subgenre-group-tags">
                {#each group.labels as subgenre, index (index)}
                  <StemTag>
                    <span class="tag bold capitalize">
                      {toTranslatedSubgenre(subgenre)}
                    </span>
                  </StemTag>
                {/each}
              </div>
              <div class="recommendation-sources-items">
                {#each group.sources as source (source.media.key)}
                  <RecommendationSourceItem {source} />
                {/each}
              </div>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    {#if !isLoading}
      <RenderFor audience="free">
        <UpsellCta
          source="recommendation-reasons"
          title={m.text_vip_upsell_recommendation_reasons_title()}
        >
          {m.text_vip_upsell_recommendation_reasons()}
        </UpsellCta>
      </RenderFor>
    {/if}
  </div>
</Drawer>

<style lang="scss">
  .recommendation-sources-loading {
    display: flex;
    justify-content: center;
    padding: var(--gap-xl) 0;
  }

  .trakt-recommendation-sources-drawer {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xl);
    padding: var(--ni-4);
  }

  .recommendation-sources-section {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }

  .recommendation-sources-section-header {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
    padding: var(--ni-10) var(--ni-12);
    border-radius: var(--border-radius-m);
    background: color-mix(
      in srgb,
      var(--section-accent, var(--color-text-primary)) 8%,
      transparent
    );
    border: var(--ni-1) solid
      color-mix(
        in srgb,
        var(--section-accent, var(--color-text-primary)) 12%,
        transparent
      );

    &[data-type="people"] {
      --section-accent: var(--color-text-emphasis);
    }

    &[data-type="activity"] {
      --section-accent: var(--list-meta-info-color);
    }

    &[data-type="favorite"] {
      --section-accent: var(--color-vip-border-accent);
    }

    &[data-type="subgenre"] {
      --section-accent: var(--color-text-secondary);
    }
  }

  .recommendation-sources-section-icon {
    display: flex;
    color: var(--section-accent, var(--color-text-secondary));

    :global(svg) {
      width: var(--ni-14);
      height: var(--ni-14);
    }
  }

  .recommendation-sources-person {
    display: flex;
    align-items: center;
    gap: var(--gap-s);
    padding: var(--ni-4) var(--ni-2);
  }

  .recommendation-sources-person-headshot {
    width: var(--ni-56);
    height: var(--ni-56);
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
  }

  .recommendation-sources-person-copy {
    display: flex;
    flex-direction: column;
    flex: 1;
    gap: var(--gap-xxs);
    min-width: 0;
  }

  .trakt-recommendation-source-item {
    display: contents;

    :global(.trakt-card-footer) {
      display: none;
    }
  }

  .recommendation-sources-more {
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 2 / 3;
    border-radius: var(--border-radius-m);
    background: var(--color-background-default-hover);
    font-weight: 700;
  }

  .recommendation-sources-items {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--gap-xs);
    container-type: inline-size;

    --width-override-card: calc((100cqi - 3 * var(--gap-xs)) / 4);
    --card-aspect-ratio: calc(
      var(--height-portrait-card-cover) / var(--width-portrait-card)
    );
    --height-override-card-cover: calc(
      var(--width-override-card) * var(--card-aspect-ratio)
    );
    --height-override-card: calc(
      var(--height-override-card-cover) + var(--gap-xxs)
    );
  }

  .recommendation-sources-subgenre-groups {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }

  .recommendation-sources-subgenre-group {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
    padding: var(--ni-12);
    border-radius: var(--border-radius-l);
    background: color-mix(in srgb, var(--color-text-primary) 4%, transparent);
  }

  .recommendation-sources-subgenre-group-tags {
    display: flex;
    gap: var(--gap-xs);

    :global(.trakt-stem-tag) {
      display: flex;
    }
  }
</style>
