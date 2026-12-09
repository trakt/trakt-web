import * as m from '$lib/features/i18n/messages.ts';
import type { MatchKind } from '$lib/requests/models/MatchKind.ts';
import type { RealityCheck } from '$lib/requests/models/RealityCheck.ts';
import type { RealityCheckVariant } from '$lib/requests/models/RealityCheckVariant.ts';
import type { RealityTier } from '$lib/requests/models/RealityTier.ts';
import { toTranslatedRealityTier } from '$lib/utils/formatting/string/toTranslatedRealityTier.ts';
import { isDocumentaryCheck } from '$lib/utils/reality/isDocumentaryCheck.ts';
import { toRealityTierColor } from '$lib/utils/reality/toRealityTierColor.ts';
import { toUpperFirst } from '$lib/utils/string/toUpperFirst.ts';
import { stripMarkdownLinks } from '$lib/utils/markdown/stripMarkdownLinks.ts';
import type {
  SentimentVerdict,
  SummarySentiment,
} from '../../../header-kit/toSummarySentiment.ts';
import { matchLevel } from '../../../sentiment/_internal/matchLevel.ts';
import { matchSteps } from '../../../sentiment/_internal/matchSteps.ts';
import { matchTiers } from '../../../sentiment/_internal/matchTiers.ts';
import type { InsightSignal } from './InsightSignal.ts';
import type { InsightSignals } from './InsightSignals.ts';
import type { InsightsMatch } from './InsightsMatch.ts';
import type { InsightsMatchDisplay } from './InsightsMatchDisplay.ts';

/**
 * The Insights column's rules: which of the three signals show, what each one
 * says, and which facts fill the room the signals leave.
 *
 * The column holds about three items, like the social column's three friends.
 * Signals take slots first, facts fill the rest: three signals leave no room
 * for facts, two leave one, one leaves two. Sentiment alone is the classic
 * column - the verdict pill and its three bullets, no tiles.
 *
 * Unreleased titles have nothing to review or fact-check, so only Match can
 * show, and its second fact is the release date.
 */
type ToInsightSignalsParams = {
  sentiment: SummarySentiment | null;
  reality: RealityCheckVariant | Nil;
  match: InsightsMatch | null;
  isUpcoming: boolean;
  releaseLine: string | null;
  display: InsightsMatchDisplay;
  locale: string;
};

const SEGMENT_FILL: Record<SentimentVerdict, number> = {
  positive: 3,
  mixed: 2,
  negative: 1,
};
const VERDICT_COLOR: Record<SentimentVerdict, string> = {
  positive: 'var(--green-400)',
  mixed: 'var(--yellow-400)',
  negative: 'var(--red-400)',
};
const REALITY_FILL: Record<Exclude<RealityTier, 'unclear'>, number> = {
  faithful: 4,
  mostly_true: 3,
  loose: 2,
  in_name_only: 1,
};
const MATCH_GISTS: Record<
  MatchKind,
  Record<1 | 2 | 3 | 4 | 5, () => string>
> = {
  match: {
    1: () => m.text_signal_gist_match_not_for_you(),
    2: () => m.text_signal_gist_match_not_your_usual(),
    3: () => m.text_signal_gist_match_maybe(),
    4: () => m.text_signal_gist_match_good_fit(),
    5: () => m.text_signal_gist_match_top_pick(),
  },
  hype: {
    1: () => m.text_signal_gist_match_not_for_you(),
    2: () => m.text_signal_gist_match_not_your_usual(),
    3: () => m.text_signal_gist_match_maybe(),
    4: () => m.text_signal_gist_hype_looking_good(),
    5: () => m.text_signal_gist_hype_cant_wait(),
  },
};
const SENTIMENT_GISTS: Record<SentimentVerdict, () => string> = {
  positive: () => m.text_signal_gist_sentiment_positive(),
  mixed: () => m.text_signal_gist_sentiment_mixed(),
  negative: () => m.text_signal_gist_sentiment_negative(),
};
const REALITY_GISTS: Record<Exclude<RealityTier, 'unclear'>, () => string> = {
  faithful: () => m.text_signal_gist_reality_faithful(),
  mostly_true: () => m.text_signal_gist_reality_mostly_true(),
  loose: () => m.text_signal_gist_reality_loose(),
  in_name_only: () => m.text_signal_gist_reality_in_name_only(),
};
const REALITY_SEGMENTS = 4;
const SENTIMENT_SEGMENTS = 3;
const MAYBE_LEVEL = 3;
const INSIGHTS_ONLY_FACTS = 3;

function withPercent(percentText: string | null, source: string): string {
  return percentText ? `${percentText} · ${source}` : source;
}

function toFirstSentence(text: string): string {
  return (
    text
      .trim()
      .split(/(?<=[.!?])\s/)
      .at(0) ?? ''
  );
}

function toMatchSignal(
  { score, kind }: InsightsMatch,
  display: InsightsMatchDisplay,
): InsightSignal | null {
  const level = matchLevel(score, kind);
  if (level === 0 || score === null) return null;

  const tier = matchTiers(kind)[level];
  const steps = matchSteps(kind);
  const step = steps.indexOf(level) + 1;
  const isPercent = display === 'percent';
  const color =
    kind === 'match' && level === MAYBE_LEVEL
      ? 'var(--color-match-maybe)'
      : tier.color;
  const label = tier.label();

  return {
    key: 'match',
    tab: 'match',
    color,
    title: label,
    gist: MATCH_GISTS[kind][level](),
    subline: withPercent(
      isPercent ? m.text_signal_match_percent({ percent: score }) : null,
      m.text_signal_from_ratings(),
    ),
    label: isPercent
      ? m.text_signal_label_match_percent({ percent: score, tier: label })
      : m.text_signal_label_steps({
          label,
          step,
          total: steps.length,
        }),
    glyph: {
      segments: steps.length,
      filled: step,
      percent: isPercent ? score : null,
      center: isPercent ? String(score) : null,
    },
  };
}

function toSentimentSignal(
  sentiment: SummarySentiment,
  display: InsightsMatchDisplay,
): InsightSignal {
  const { verdict, label, percent } = sentiment;
  const hasPercent = display === 'percent' && percent !== null;

  return {
    key: 'sentiment',
    tone: verdict,
    tab: 'sentiment',
    color: VERDICT_COLOR[verdict],
    title: label,
    gist: SENTIMENT_GISTS[verdict](),
    subline: withPercent(
      hasPercent ? m.text_signal_positive_percent({ percent }) : null,
      m.text_signal_sentiment_analysis(),
    ),
    label:
      percent === null
        ? m.text_signal_label_sentiment_plain({ verdict: label })
        : m.text_signal_label_sentiment({ verdict: label, percent }),
    glyph: {
      segments: SENTIMENT_SEGMENTS,
      filled: SEGMENT_FILL[verdict],
      percent: hasPercent ? percent : null,
      center: hasPercent ? String(percent) : null,
    },
  };
}

function toRealitySignal(
  tier: Exclude<RealityTier, 'unclear'>,
  summary: string,
  display: InsightsMatchDisplay,
): InsightSignal {
  const filled = REALITY_FILL[tier];
  const detail = toFirstSentence(stripMarkdownLinks(summary));

  return {
    key: 'reality',
    tab: 'reality-check',
    color: toRealityTierColor(tier) ?? 'var(--color-text-secondary)',
    title: toTranslatedRealityTier(tier),
    gist: REALITY_GISTS[tier](),
    subline: detail
      ? m.text_signal_reality_detail({ detail })
      : m.text_signal_reality_check(),
    label: m.text_signal_label_reality({
      tier: toTranslatedRealityTier(tier),
      step: filled,
    }),
    glyph: {
      segments: REALITY_SEGMENTS,
      filled,
      percent: null,
      center: display === 'percent' ? `${filled}/${REALITY_SEGMENTS}` : null,
    },
  };
}

function toRealityFacts(reality: RealityCheck): ReadonlyArray<string> {
  const claim = reality.detail?.claims.find(
    ({ label }) => label !== 'accurate',
  );

  return [reality.summary, claim?.documented]
    .map((note) => stripMarkdownLinks(note ?? '').trim())
    .filter((note) => note !== '');
}

function toGistLine(
  signals: ReadonlyArray<InsightSignal>,
  locale: string,
): { lead: string; rest: string | null } {
  const [lead = '', ...rest] = signals.map(({ gist }) => gist);

  return {
    lead: toUpperFirst(lead, locale),
    rest: rest.length > 0 ? rest.join(' · ') : null,
  };
}

function toFactCount(signalCount: number, isInsightsOnly: boolean): number {
  if (isInsightsOnly) return INSIGHTS_ONLY_FACTS;
  if (signalCount === 3) return 0;
  return signalCount === 2 ? 1 : 2;
}

export function toInsightSignals(
  params: ToInsightSignalsParams,
): InsightSignals | null {
  const {
    sentiment,
    reality,
    match,
    isUpcoming,
    releaseLine,
    display,
    locale,
  } = params;

  const sentimentSignal =
    sentiment && !isUpcoming ? toSentimentSignal(sentiment, display) : null;
  const story = reality && !isDocumentaryCheck(reality) ? reality : null;
  const realityTier = story?.verdict;
  const realitySignal =
    realityTier && realityTier !== 'unclear' && !isUpcoming
      ? toRealitySignal(realityTier, story?.summary ?? '', display)
      : null;
  const matchSignal = match ? toMatchSignal(match, display) : null;

  const present = [matchSignal, sentimentSignal, realitySignal].filter(
    (signal) => signal !== null,
  );
  if (present.length === 0) return null;

  const isInsightsOnly = present.length === 1 && sentimentSignal !== null;
  const factCount = toFactCount(present.length, isInsightsOnly);

  const matchReasons = match?.reasons ?? [];
  const facts =
    sentimentSignal && sentiment
      ? sentiment.bullets
      : matchSignal
        ? isUpcoming && releaseLine
          ? [...matchReasons.slice(0, factCount - 1), releaseLine]
          : matchReasons
        : story
          ? toRealityFacts(story)
          : [];

  return {
    signals: isInsightsOnly ? [] : present,
    ringSignals: present,
    verdict: isInsightsOnly ? sentiment : null,
    meta: isInsightsOnly ? null : toGistLine(present, locale),
    facts: facts.slice(0, factCount),
    factColor:
      (sentimentSignal ?? matchSignal ?? realitySignal)?.color ??
      'currentColor',
  };
}
