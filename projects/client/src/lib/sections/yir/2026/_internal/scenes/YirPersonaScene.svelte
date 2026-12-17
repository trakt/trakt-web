<script lang="ts">
  import { getYirVoice } from "../voice/getYirVoice";
  import { getLocale, languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages";
  import type { YirPersonaId } from "$lib/requests/models/YirPersonaId";
  import type { YirPersonaResult } from "$lib/requests/models/YirPersonaResult";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { toHumanDateRange } from "$lib/utils/formatting/date/toHumanDateRange";
  import { toHumanMonth } from "$lib/utils/formatting/date/toHumanMonth";
  import { toPercentage } from "$lib/utils/formatting/number/toPercentage";
  import { personaAccentOn } from "../persona/personaAccentOn";
  import { personaCopy } from "../persona/personaCopy";
  import { personaStandings } from "../persona/personaStandings";
  import { streakRange } from "../persona/streakRange";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import YirScene from "./YirScene.svelte";

  const STANDINGS_LIMIT = 3;
  const locale = getLocale();
  const language = languageTag();

  const voice = getYirVoice();

  const SHAPE_CONTRAST = 3;

  type Standing = ReturnType<typeof personaStandings>[number];

  const STANDING_LABELS: Record<Standing["standing"], () => string> = {
    persona: () =>
      voice.isMe
        ? m.yir_2026_persona_standing_persona()
        : m.yir_2026_persona_standing_persona_visitor(),
    "neck-and-neck": m.yir_2026_persona_standing_neck_and_neck,
    "close-behind": m.yir_2026_persona_standing_close_behind,
    "further-back": m.yir_2026_persona_standing_further_back,
  };

  const {
    id,
    index,
    result,
    year,
  }: {
    id: string;
    index: number;
    result: YirPersonaResult;
    year: number;
  } = $props();

  const accentOf = (persona: YirPersonaId) =>
    personaAccentOn({
      id: persona,
      on: result.persona,
      minContrast: SHAPE_CONTRAST,
    });

  const standings = $derived(
    personaStandings({ result, limit: STANDINGS_LIMIT }),
  );

  type Share = { before: string; percent: string; after: string };

  const PERCENT_SLOT = "\u0001";
  const shareOfYear = (months: number): Share => {
    const [before = "", after = ""] = m
      .yir_2026_persona_share_of_year({ percent: PERCENT_SLOT })
      .split(PERCENT_SLOT);

    return {
      before,
      percent: toPercentage(months / result.monthly.length, locale),
      after,
    };
  };

  const monthsWon = (entry: Standing): Share | null => {
    if (entry.monthsWon > 0) return shareOfYear(entry.monthsWon);

    return entry.standing === "neck-and-neck" ||
      entry.standing === "close-behind"
      ? { before: m.yir_2026_persona_never_on_top(), percent: "", after: "" }
      : null;
  };

  const contenders = $derived(
    [...new Set(result.monthly.map((entry) => entry.persona))]
      .filter(
        (id) =>
          id !== "wildcard" &&
          id !== "opening-act" &&
          !standings.some((entry) => entry.id === id),
      )
      .map((id) => ({
        id,
        won: shareOfYear(
          result.monthly.filter((entry) => entry.persona === id).length,
        ),
      })),
  );

  const CONTENDERS_NAMED = 2;

  const contenderNames = $derived.by(() => {
    const names = contenders.map(({ id }) => personaCopy(id).name);
    if (names.length <= CONTENDERS_NAMED + 1) return names;

    return [
      ...names.slice(0, CONTENDERS_NAMED),
      toPluralMessage(
        names.length - CONTENDERS_NAMED,
        m.yir_2026_persona_contenders_more_one,
        m.yir_2026_persona_contenders_more_other,
      ),
    ];
  });

  const contendersSummary = $derived(
    m.yir_2026_persona_contenders_summary({
      personas: new Intl.ListFormat(language, {
        style: "long",
        type: "conjunction",
      }).format(contenderNames),
    }),
  );

  const persona = $derived(personaCopy(result.persona).name);
  const isDecidedByMonths = $derived(
    !!result.runnerUp &&
      (result.scores[result.runnerUp] ?? 0) >
        (result.scores[result.persona] ?? 0),
  );
  const lead = $derived.by(() => {
    if (!result.runnerUp)
      return m.yir_2026_persona_scene_lead_strong({ persona });
    if (isDecidedByMonths)
      return m.yir_2026_persona_scene_lead_months({ persona });
    if (result.confidence === "strong")
      return voice.isMe
        ? m.yir_2026_persona_scene_lead_close({ persona })
        : m.yir_2026_persona_scene_lead_close_visitor({
            name: voice.name,
            persona,
          });
    return voice.isMe
      ? m.yir_2026_persona_scene_lead_leaning({ persona })
      : m.yir_2026_persona_scene_lead_leaning_visitor({
          name: voice.name,
          persona,
        });
  });

  const streakDates = $derived(streakRange(result.streak));
</script>

{#snippet share(parts: Share)}
  <span class="yir-persona-won">
    {parts.before}<b>{parts.percent}</b>{parts.after}
  </span>
{/snippet}

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_persona_scene_kicker()}
  title={voice.isMe
    ? m.yir_2026_persona_scene_title()
    : m.yir_2026_persona_scene_title_visitor()}
  {lead}
>
  <div class="yir-persona-spectrum">
    <div class="yir-persona-ranking">
      <ol class="yir-persona-standings">
        {#each standings as entry, position (entry.id)}
          {@const won = monthsWon(entry)}
          <li
            class:is-persona={entry.standing === "persona"}
            style:--dot={accentOf(entry.id)}
            style:--d="calc(var(--yir-beat) * {position} * 0.7)"
            data-reveal
          >
            <i class="yir-persona-dot"></i>
            <span class="yir-persona-label">
              <span class="yir-persona-name">{personaCopy(entry.id).name}</span>
              <span class="yir-persona-basis">
                {personaCopy(entry.id).basis}
              </span>
            </span>
            <span class="yir-persona-meta">
              <span class="yir-persona-standing">
                {STANDING_LABELS[entry.standing]()}
              </span>
              {#if won}
                {@render share(won)}
              {/if}
            </span>
          </li>
        {/each}
      </ol>

      {#if contenders.length > 0}
        <details
          class="yir-persona-contenders"
          style:--d="calc(var(--yir-beat) * {standings.length} * 0.7)"
          data-reveal
        >
          <summary>
            {contendersSummary}<span class="yir-persona-caret">
              <CaretRightIcon />
            </span>
          </summary>
          <ol>
            {#each contenders as contender (contender.id)}
              <li style:--dot={accentOf(contender.id)}>
                <i class="yir-persona-dot"></i>
                <span class="yir-persona-label">
                  <span class="yir-persona-name">
                    {personaCopy(contender.id).name}
                  </span>
                  <span class="yir-persona-basis">
                    {personaCopy(contender.id).basis}
                  </span>
                </span>
                {@render share(contender.won)}
              </li>
            {/each}
          </ol>
        </details>
      {/if}
    </div>

    {#if result.streak.longest > 0}
      <dl class="yir-persona-facts" data-reveal>
        <div>
          <dt>{m.yir_2026_reel_streak()}</dt>
          <dd>{formatNumber(result.streak.longest)}</dd>
          <span>{m.yir_2026_reel_days_in_row()}</span>
          {#if streakDates}
            <span>{toHumanDateRange({ ...streakDates, locale })}</span>
          {/if}
        </div>
      </dl>
    {/if}
  </div>

  {#if result.monthly.length > 0}
    <div class="yir-persona-months" data-reveal>
      <span class="yir-persona-months-kicker">
        {m.yir_2026_reel_month_by_month()}
      </span>
      <ol>
        {#each result.monthly as entry (entry.month)}
          <li style:--dot={accentOf(entry.persona)}>
            <i class="yir-persona-dot"></i>
            <span class="yir-persona-month">
              {toHumanMonth(
                new Date(year, entry.month - 1, 1),
                language,
                "short",
              )}
            </span>
            <span class="yir-persona-month-name">
              {personaCopy(entry.persona).name}
            </span>
          </li>
        {/each}
      </ol>
    </div>
  {/if}
</YirScene>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .yir-persona-spectrum {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ni-48);
    align-items: start;

    @include for-desktop {
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    }
  }

  .yir-persona-standings {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;

    li {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center;
      gap: var(--ni-16);
      padding-block: var(--ni-20);
      border-bottom: var(--ni-1) solid var(--color-yir-separator);
    }

    li.is-persona {
      border-bottom-color: var(--color-yir-accent);
    }
  }

  .yir-persona-name {
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-20), 2.6vw, var(--ni-32));
    line-height: 1.1;
    overflow-wrap: break-word;
  }

  .yir-persona-ranking {
    display: flex;
    flex-direction: column;
    gap: var(--ni-24);
  }

  .yir-persona-contenders {
    --contenders-duration: calc(var(--yir-beat) * 3);

    interpolate-size: allow-keywords;

    &::details-content {
      block-size: 0;
      overflow: clip;
      opacity: 0;
      transition:
        block-size var(--contenders-duration) cubic-bezier(0.2, 0.8, 0.2, 1),
        opacity var(--contenders-duration) ease-out,
        content-visibility var(--contenders-duration) allow-discrete;
    }

    &[open]::details-content {
      block-size: auto;
      opacity: 1;
    }

    summary {
      display: block;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      list-style: none;
      font-size: var(--font-size-tag);
      color: var(--color-yir-text-muted);

      &::-webkit-details-marker {
        display: none;
      }
    }

    .yir-persona-caret {
      display: inline-flex;
      vertical-align: middle;
      margin-inline-start: var(--ni-8);
      inline-size: 0.75em;
      block-size: 0.75em;

      :global(svg) {
        inline-size: 100%;
        block-size: 100%;
      }

      transform: rotate(calc(var(--rtl-sign) * 90deg));
      transition: transform var(--transition-increment) ease-out;
    }

    &[open] .yir-persona-caret {
      transform: rotate(calc(var(--rtl-sign) * -90deg));
    }

    ol {
      display: flex;
      flex-direction: column;
      gap: var(--ni-12);
      margin: 0;
      padding: var(--ni-16) 0 0;
      list-style: none;
    }

    li {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center;
      gap: var(--ni-16);
    }

    .yir-persona-name {
      font-family: inherit;
      font-size: var(--font-size-text);
    }
  }

  .yir-persona-label {
    display: flex;
    flex-direction: column;
    gap: var(--ni-4);
    min-inline-size: 0;
  }

  .yir-persona-basis {
    font-size: var(--font-size-tag);
    color: var(--color-yir-text-muted);
  }

  .is-persona .yir-persona-name {
    color: var(--color-yir-text-accent);
  }

  .yir-persona-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: var(--ni-4);
    text-align: end;
  }

  .yir-persona-standing {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-secondary);
  }

  .is-persona .yir-persona-standing {
    color: var(--color-yir-text-accent);
  }

  .yir-persona-won {
    font-size: var(--font-size-tag);
    color: var(--color-yir-text-muted);

    b {
      font-weight: 700;
      color: var(--color-yir-text-primary);
    }
  }

  .yir-persona-dot {
    display: block;
    width: var(--ni-12);
    height: var(--ni-12);
    border-radius: 50%;
    background: var(--dot);
  }

  .yir-persona-facts {
    display: flex;
    flex-direction: column;
    margin: 0;

    div {
      display: flex;
      flex-direction: column;
      gap: var(--ni-6);
      padding-top: var(--ni-16);
      border-top: var(--ni-2) solid var(--color-yir-accent);
    }

    dt {
      font-family: var(--yir-font-mono);
      font-size: var(--font-size-tag);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--color-yir-text-muted);
    }

    dd {
      margin: 0;
      font-family: var(--yir-font-display);
      font-size: clamp(var(--ni-28), 3.6vw, var(--ni-48));
      line-height: 1.05;
      color: var(--color-yir-accent);
      font-variant-numeric: tabular-nums;
    }

    span {
      color: var(--color-yir-text-secondary);
    }
  }

  .yir-persona-months {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);

    ol {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--ni-16);
      margin: 0;
      padding: 0;
      list-style: none;

      @container (min-width: 40rem) {
        grid-template-columns: repeat(6, minmax(0, 1fr));
      }
    }

    li {
      display: flex;
      flex-direction: column;
      gap: var(--ni-6);
      padding-top: var(--ni-12);
      border-top: var(--ni-2) solid var(--dot);
    }
  }

  .yir-persona-months-kicker,
  .yir-persona-month {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
  }

  .yir-persona-month-name {
    font-family: var(--yir-font-display);
    line-height: 1.1;
    overflow-wrap: break-word;
  }
</style>
