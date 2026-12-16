<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useVipUpsell } from "$lib/features/upsell/useVipUpsell.ts";
  import type { YirPersonaId } from "$lib/requests/models/YirPersonaId.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import YirFreePersonaTeaser from "./free/YirFreePersonaTeaser.svelte";
  import { personaAccentOn } from "./persona/personaAccentOn.ts";
  import { getYirVoice } from "./voice/getYirVoice.ts";

  const { persona }: { persona: YirPersonaId } = $props();

  const LARGE_TEXT_CONTRAST = 3;

  const voice = getYirVoice();

  const accentOf = (id: YirPersonaId) =>
    personaAccentOn({ id, on: persona, minContrast: LARGE_TEXT_CONTRAST });
  const { trackClick, trackImpression } = useVipUpsell(() => "yir-community");

  const copy = $derived(
    voice.isMe
      ? m.yir_2026_visitor_upsell_self()
      : m.yir_2026_visitor_upsell({ name: voice.name }),
  );
</script>

<section class="trakt-yir-visitor-upsell" use:trackImpression>
  <div class="yir-visitor-upsell-inner">
    <div class="yir-visitor-upsell-persona">
      <span class="yir-visitor-upsell-kicker">
        {m.yir_free_persona_kicker()}
      </span>
      <YirFreePersonaTeaser {accentOf} />
    </div>

    <div class="yir-visitor-upsell-pitch">
      <p>{copy}</p>
      <Link
        href={UrlBuilder.vip("yir-community")}
        color="inherit"
        underline="none"
        onclick={trackClick}
      >
        <span class="yir-visitor-upsell-cta">
          {m.yir_2026_visitor_upsell_cta()}
        </span>
      </Link>
    </div>
  </div>
</section>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-yir-visitor-upsell {
    width: 100%;
    padding-block: clamp(var(--ni-48), 8vw, var(--ni-96));
    border-top: var(--ni-1) solid
      color-mix(in srgb, var(--color-yir-accent) 30%, transparent);
    background:
      radial-gradient(
        ellipse at 20% 50%,
        color-mix(in srgb, var(--color-yir-accent) 22%, transparent),
        transparent 60%
      ),
      var(--color-yir-surface);

    .yir-visitor-upsell-cta {
      display: inline-block;
      padding: var(--ni-10) var(--ni-20);
      font-family: var(--yir-font-mono);
      font-size: var(--font-size-tag);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      white-space: nowrap;
      color: var(--color-yir-badge-foreground);
      border-radius: var(--border-radius-m);
      background: var(--color-yir-badge-background);
      box-shadow: 0 0 var(--ni-32) var(--color-yir-upgrade-glow);
      transition: filter var(--transition-increment) ease-in-out;

      @include for-mouse {
        &:hover {
          filter: brightness(1.1);
        }
      }
    }
  }

  .yir-visitor-upsell-inner {
    --yir-visitor-upsell-gutter: var(--ni-24);

    display: grid;
    gap: var(--ni-24);
    box-sizing: border-box;
    max-width: var(--ni-1280);
    margin-inline: auto;
    padding-inline: var(--yir-visitor-upsell-gutter);
    text-align: center;

    @include for-tablet-lg {
      --yir-visitor-upsell-gutter: var(--ni-48);

      padding-inline-start: calc(var(--layout-sidebar-distance) + var(--ni-24));
    }

    @include for-desktop {
      --yir-visitor-upsell-gutter: var(--ni-72);

      padding-inline-start: calc(var(--layout-sidebar-distance) + var(--ni-32));

      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      align-items: center;
      gap: var(--ni-64);
      text-align: start;
    }
  }

  .yir-visitor-upsell-persona {
    --yir-persona-teaser-max: var(--ni-72);

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-8);

    @include for-desktop {
      align-items: flex-start;

      :global(.trakt-yir-free-persona-teaser) {
        place-items: start;
      }
    }
  }

  .yir-visitor-upsell-kicker {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
  }

  .yir-visitor-upsell-pitch {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-20);

    p {
      margin: 0;
      max-width: 36ch;
      font-size: var(--font-size-title);
      color: var(--color-yir-text-secondary);
      text-wrap: balance;
    }

    @include for-desktop {
      align-items: flex-start;
    }
  }
</style>
