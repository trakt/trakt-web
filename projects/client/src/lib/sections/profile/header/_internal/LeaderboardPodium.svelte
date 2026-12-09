<script lang="ts">
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import { useVipVeteranEnabled } from "$lib/features/vip-veteran/stores/useVipVeteranEnabled.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import UserTierRing from "$lib/features/vip-veteran/UserTierRing.svelte";
  import type { LeaderboardPlace } from "./LeaderboardPlace.ts";
  import { toProfileTierStyle } from "./toProfileTierStyle.ts";

  const PODIUM_SIZE = 3;
  const PODIUM_TONES = ["first", "second", "third"] as const;
  const SPARKLES = ["a", "b", "c"] as const;
  // Names wait for the podium to settle; a tooltip opened mid-rise stays
  // pinned where the face used to be.
  const NAME_DELAY = 800;

  const {
    places,
    isLoading,
  }: { places: ReadonlyArray<LeaderboardPlace>; isLoading: boolean } =
    $props();

  const isTierShown = useVipVeteranEnabled();
</script>

<!-- Faces instead of names: the top three of your circle, each ringed in
     their own VIP tier like the header avatar, ranked in gold, silver and
     bronze, the name on hover. With a mouse, hovering stages them on a podium:
     they swap into 2-1-3, dip, then pillars rise from the floor and lift them,
     bronze first and gold last. Place lives on the podium, tier on the ring,
     which plays while the podium is hovered. -->
<ol
  class="trakt-leaderboard-podium"
  aria-busy={isLoading}
  data-count={places.length}
>
  {#if isLoading}
    {#each Array.from({ length: PODIUM_SIZE }) as _, index (index)}
      <li class="podium-place is-placeholder">
        <span class="podium-face">
          <span class="podium-face-photo"></span>
        </span>
      </li>
    {/each}
  {:else}
    {#each places as place, index (place.key)}
      {@const tone = PODIUM_TONES.at(index)}
      <li class="podium-place" data-tone={tone}>
        <span class="podium-slot">
          <span class="podium-step" aria-hidden="true"></span>
          <span class="podium-lift">
            {#if tone === "first"}
              {#each SPARKLES as sparkle (sparkle)}
                <span
                  class="podium-sparkle"
                  data-sparkle={sparkle}
                  aria-hidden="true"
                ></span>
              {/each}
            {/if}
            <Tooltip
              content={place.name}
              variant="compact"
              delayDuration={NAME_DELAY}
            >
              <span class="podium-face" style={toProfileTierStyle(place.tier)}>
                {#if $isTierShown}
                  <UserTierRing member={place.member}>
                    <CrossOriginImage
                      src={place.avatar.url}
                      alt={place.name}
                    />
                  </UserTierRing>
                {:else}
                  <span
                    class="podium-face-ring"
                    class:is-faceted={place.tier?.tone === "director"}
                    aria-hidden="true"
                  ></span>
                  <span class="podium-face-photo">
                    <CrossOriginImage
                      src={place.avatar.url}
                      alt={place.name}
                    />
                  </span>
                {/if}
              </span>
            </Tooltip>
            <span class="podium-rank">
              {m.text_leaderboard_rank({ rank: place.rank })}
            </span>
          </span>
        </span>
      </li>
    {/each}
  {/if}
</ol>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-leaderboard-podium {
    --podium-face-size: var(--ni-36);
    --podium-ring-width: var(--ni-2);
    --podium-ring-extent: calc(2 * var(--podium-ring-width));
    --podium-gap: var(--ni-10);

    // Podium staging. Every face first dips by --podium-dip, then lifts to
    // --podium-rise above where it rests; the floor sits --podium-floor below
    // the resting face tops, in the room under the strip. The column title
    // sits just above, so gold only rises a few pixels past its resting line.
    --podium-step: calc(var(--podium-face-size) + var(--podium-gap));
    --podium-dip: var(--ni-22);
    --podium-floor: calc(var(--podium-face-size) + var(--ni-40));
    --podium-radius: var(--ni-6);

    margin: 0;
    padding: 0;
    list-style: none;

    display: flex;
    gap: var(--podium-gap);

    // In the strip, drop the rings onto the cap line of the first stat row
    // beside them; the pager pairs the faces with posters instead.
    @include for-desktop {
      padding-block-start: calc(var(--ni-4) + var(--ni-3));
    }

    @include for-tablet-sm-and-below {
      --podium-face-size: var(--ni-28);
      --podium-gap: var(--ni-8);
    }
  }

  .podium-place {
    --podium-tone: var(--color-foreground);
    --podium-shift: 0px;
    --podium-rise: 0px;
    --podium-delay: 0ms;

    display: flex;
    flex-direction: column;
    align-items: center;

    &[data-tone="first"] {
      --podium-tone: var(--color-podium-gold);
      --podium-shift: var(--podium-step);
      --podium-rise: var(--ni-4);
      --podium-delay: calc(var(--transition-increment) * 2.6);
    }

    &[data-tone="second"] {
      --podium-tone: var(--color-podium-silver);
      --podium-shift: calc(-1 * var(--podium-step));
      --podium-rise: calc(-1 * (var(--ni-4) + var(--ni-2)));
      --podium-delay: calc(var(--transition-increment) * 2);
    }

    &[data-tone="third"] {
      --podium-tone: var(--color-podium-bronze);
      --podium-rise: calc(-1 * var(--ni-16));
      --podium-delay: calc(var(--transition-increment) * 1.6);
    }

    // A lone winner has nowhere to swap to.
    [data-count="1"] > & {
      --podium-shift: 0px;
    }
  }

  // Moves sideways into the 2-1-3 order and dips; gold crosses over silver.
  .podium-slot {
    position: relative;

    transition: transform calc(var(--transition-increment) * 2)
      cubic-bezier(0.4, 0, 0.2, 1);

    [data-tone="first"] > & {
      z-index: 1;
    }
  }

  // Lifts the face and its rank off the dip onto the pillar.
  .podium-lift {
    position: relative;

    display: flex;
    flex-direction: column;
    align-items: center;
    /* The ring is a shadow, so clear it before the rank. */
    gap: calc(var(--ni-4) + var(--podium-ring-extent));

    transition: transform calc(var(--transition-increment) * 2)
      cubic-bezier(0.4, 0, 0.2, 1);
  }

  // Stands on the floor and reaches up to the bottom of the lifted ring. It
  // never moves; a clip reveals it from the floor up, keeping the corners
  // round while it grows.
  .podium-step {
    position: absolute;
    inset-inline: calc(-1 * var(--podium-ring-extent));
    inset-block-start: calc(
      var(--podium-face-size) + var(--podium-ring-extent) - var(--podium-dip) -
        var(--podium-rise)
    );
    block-size: calc(
      var(--podium-floor) - var(--podium-face-size) -
        var(--podium-ring-extent) + var(--podium-rise)
    );

    overflow: hidden;
    pointer-events: none;

    border-block-start: var(--ni-2) solid var(--podium-tone);
    border-start-start-radius: var(--podium-radius);
    border-start-end-radius: var(--podium-radius);
    background: linear-gradient(
      to bottom,
      color-mix(in oklch, var(--podium-tone) 30%, transparent),
      color-mix(in oklch, var(--podium-tone) 6%, transparent)
    );

    clip-path: inset(
      100% 0 0 0 round var(--podium-radius) var(--podium-radius) 0 0
    );
    transition: clip-path calc(var(--transition-increment) * 1.2)
      cubic-bezier(0.4, 0, 1, 1);

    // Gold catches the light once it lands.
    [data-tone="first"] > .podium-slot > &::after {
      content: "";
      position: absolute;
      inset: 0;

      background: linear-gradient(
        100deg,
        transparent 30%,
        color-mix(in oklch, var(--shade-10) 55%, transparent) 50%,
        transparent 70%
      );
      opacity: 0;
      transform: translateX(-100%);
    }
  }

  .podium-sparkle {
    --sparkle-size: var(--ni-6);
    --sparkle-delay: 0ms;

    position: absolute;
    inline-size: var(--sparkle-size);
    block-size: var(--sparkle-size);

    pointer-events: none;
    background: var(--podium-tone);
    clip-path: polygon(
      50% 0,
      62% 38%,
      100% 50%,
      62% 62%,
      50% 100%,
      38% 62%,
      0 50%,
      38% 38%
    );
    opacity: 0;
    transform: scale(0);

    // Tucked into the corners the lower neighbours leave free, clear of the
    // column title above.
    &[data-sparkle="a"] {
      --sparkle-size: var(--ni-10);
      --sparkle-delay: calc(var(--transition-increment) * 6);
      inset-block-start: calc(-1 * var(--ni-6));
      inset-inline-start: calc(-1 * var(--ni-12));
    }

    &[data-sparkle="b"] {
      --sparkle-size: var(--ni-8);
      --sparkle-delay: calc(var(--transition-increment) * 7.5);
      inset-block-start: 0;
      inset-inline-end: calc(-1 * var(--ni-14));
    }

    &[data-sparkle="c"] {
      --sparkle-delay: calc(var(--transition-increment) * 9);
      inset-block-start: var(--ni-8);
      inset-inline-end: calc(-1 * var(--ni-20));
    }
  }

  // Only the desktop strip has room under it; the tablet pager would clip
  // the pillars.
  @include for-mouse {
    @include for-desktop {
      .trakt-leaderboard-podium:not([aria-busy="true"]):hover {
        .podium-slot {
          transform: translate(
            calc(var(--podium-shift) * var(--rtl-sign)),
            var(--podium-dip)
          );
        }

        .podium-lift {
          transform: translateY(
            calc(-1 * (var(--podium-dip) + var(--podium-rise)))
          );
          transition: transform calc(var(--transition-increment) * 3.2)
            cubic-bezier(0.34, 1.56, 0.64, 1) var(--podium-delay);
        }

        .podium-step {
          clip-path: inset(
            0 0 0 0 round var(--podium-radius) var(--podium-radius) 0 0
          );
          transition: clip-path calc(var(--transition-increment) * 3)
            cubic-bezier(0.2, 0.8, 0.2, 1) var(--podium-delay);
        }

        @media (prefers-reduced-motion: no-preference) {
          [data-tone="first"] .podium-step::after {
            animation: podium-sheen calc(var(--transition-increment) * 5)
              ease-in-out calc(var(--transition-increment) * 6) both;
          }

          .podium-sparkle {
            animation: podium-twinkle calc(var(--transition-increment) * 12)
              ease-in-out var(--sparkle-delay) infinite;
          }
        }
      }
    }
  }

  @keyframes podium-sheen {
    from {
      opacity: 1;
      transform: translateX(-100%);
    }

    80% {
      opacity: 1;
    }

    to {
      opacity: 0;
      transform: translateX(100%);
    }
  }

  @keyframes podium-twinkle {
    0% {
      opacity: 0;
      transform: scale(0) rotate(0deg);
    }

    15% {
      opacity: 1;
      transform: scale(1) rotate(45deg);
    }

    35%,
    100% {
      opacity: 0;
      transform: scale(0) rotate(90deg);
    }
  }

  .podium-face {
    position: relative;
    display: block;

    inline-size: var(--podium-face-size);
    block-size: var(--podium-face-size);

    // The photo fills the face on both paths: inside the plain ring's photo
    // well, and inside the member ring, which crops but does not size it.
    :global(img) {
      display: block;
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }
  }

  // The header avatar's ring at podium size: --tier-ring is the member's own
  // metal, a hairline of space off the photo.
  .podium-face-ring {
    position: absolute;
    inset: calc(-1 * var(--podium-ring-extent));

    padding: var(--podium-ring-width);
    border-radius: 50%;
    background: var(--tier-ring);

    mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    mask-composite: exclude;
  }

  // Directors' facets turn slowly, as on the header avatar.
  @media (prefers-reduced-motion: no-preference) {
    .podium-face-ring.is-faceted {
      animation: podium-facet-spin 14s linear infinite;
    }
  }

  @keyframes podium-facet-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .podium-face-photo {
    display: block;

    inline-size: 100%;
    block-size: 100%;

    border-radius: 50%;
    overflow: hidden;

    background: color-mix(in srgb, var(--color-foreground) 10%, transparent);
  }

  .podium-rank {
    font-size: var(--font-size-tag);
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--podium-tone);
  }
</style>
