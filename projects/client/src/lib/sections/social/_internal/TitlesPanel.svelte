<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useShareTitles } from "$lib/features/social-hub/useShareTitles";
  import FreshTitleCard from "./FreshTitleCard.svelte";
  import { isTargetWatched } from "./isTargetWatched";
  import SendStarter from "./SendStarter.svelte";
  import SharedPoster from "./SharedPoster.svelte";
  import SocialLoadError from "./SocialLoadError.svelte";
  import TitlesSkeleton from "./TitlesSkeleton.svelte";

  const {
    titles,
    isLoading,
    isError,
    retry,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useShareTitles();
  const { history } = useUser();

  const fresh = $derived($titles.filter(({ unreadCount }) => unreadCount > 0));
  const earlier = $derived(
    $titles.filter(({ unreadCount }) => unreadCount === 0),
  );
</script>

<div class="trakt-titles-panel">
  {#if $isError}
    <SocialLoadError
      title={m.header_share_titles_error()}
      description={m.text_share_error()}
      onRetry={retry}
    />
  {:else if $isLoading}
    <TitlesSkeleton />
  {:else if $titles.length === 0}
    <div class="panel-starter">
      <SendStarter
        title={m.text_share_titles_empty_received_title()}
        description={m.text_share_titles_empty_received_description()}
        source="social-titles"
      />
    </div>
  {:else}
    {#if fresh.length > 0}
      <section>
        <h2>{m.header_share_titles_new()}</h2>
        <ul class="panel-fresh">
          {#each fresh as title (title.key)}
            <li><FreshTitleCard {title} /></li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if earlier.length > 0}
      <section>
        <h2>{m.header_share_group_earlier()}</h2>
        <ul class="panel-earlier">
          {#each earlier as title (title.key)}
            <li>
              <SharedPoster
                {title}
                isWatched={isTargetWatched(title.target, $history)}
              />
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if $hasNextPage}
      <Button
        label={m.button_text_load_more()}
        variant="secondary"
        disabled={$isFetchingNextPage}
        onclick={fetchNextPage}
      >
        {m.button_text_load_more()}
      </Button>
    {/if}
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-titles-panel {
    --shared-poster-columns: repeat(auto-fill, minmax(9.5rem, 1fr));

    display: flex;
    flex-direction: column;
    gap: var(--gap-l);
    padding-block: var(--gap-xs) var(--gap-l);

    @include for-mobile {
      --shared-poster-columns: repeat(3, minmax(0, 1fr));
    }

    section {
      display: flex;
      flex-direction: column;
      gap: var(--gap-s);
    }

    .panel-starter {
      max-width: 47rem;
    }

    ul {
      all: unset;
      display: grid;
    }

    li {
      list-style: none;
      min-width: 0;
    }

    .panel-fresh {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
      gap: var(--gap-m);
    }

    .panel-earlier {
      grid-template-columns: var(--shared-poster-columns);
      gap: var(--gap-m) var(--gap-s);
    }
  }
</style>
