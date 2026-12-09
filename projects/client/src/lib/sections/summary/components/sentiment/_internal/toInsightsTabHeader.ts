import * as m from '$lib/features/i18n/messages.ts';
import type { MatchKind } from '$lib/requests/models/MatchKind.ts';
import type { RealityTier } from '$lib/requests/models/RealityTier.ts';
import { toTranslatedRealityTier } from '$lib/utils/formatting/string/toTranslatedRealityTier.ts';
import { toRealityTierColor } from '$lib/utils/reality/toRealityTierColor.ts';
import type {
  SentimentVerdict,
  SummarySentiment,
} from '../../header-kit/toSummarySentiment.ts';
import type { InsightsTabHeaderData } from './InsightsTabHeaderData.ts';
import { matchLevel } from './matchLevel.ts';
import { matchSteps } from './matchSteps.ts';
import { matchTiers } from './matchTiers.ts';

/**
 * The top of each Insights drawer tab: the column's ring, a title and one
 * line, then a scale that says where the title sits among its siblings.
 * The segment counts, fills and colours are the column's own, so a title
 * reads the same in both places.
 */
const MAYBE_LEVEL = 3;

const SENTIMENT_ORDER: ReadonlyArray<SentimentVerdict> = [
  'negative',
  'mixed',
  'positive',
];
const SENTIMENT_LABEL: Record<SentimentVerdict, () => string> = {
  negative: () => m.header_sentiment_negative(),
  mixed: () => m.header_sentiment_mixed(),
  positive: () => m.header_sentiment_positive(),
};
const SENTIMENT_COLOR: Record<SentimentVerdict, string> = {
  positive: 'var(--green-400)',
  mixed: 'var(--yellow-400)',
  negative: 'var(--red-400)',
};

type ScoredRealityTier = Exclude<RealityTier, 'unclear'>;

const REALITY_ORDER: ReadonlyArray<ScoredRealityTier> = [
  'in_name_only',
  'loose',
  'mostly_true',
  'faithful',
];
const REALITY_SCALE_LABEL: Record<ScoredRealityTier, () => string> = {
  in_name_only: () => m.text_reality_scale_in_name_only(),
  loose: () => m.text_reality_scale_loose(),
  mostly_true: () => m.text_reality_tier_mostly_true(),
  faithful: () => m.text_reality_scale_faithful(),
};

function toScaleLabel(label: string, current: number, total: number) {
  return m.text_signal_label_steps({ label, step: current, total });
}

type MatchHeaderParams = {
  score: number | null;
  kind: MatchKind;
  headline: string | null;
};

export function toMatchTabHeader({
  score,
  kind,
  headline,
}: MatchHeaderParams): InsightsTabHeaderData | null {
  const level = matchLevel(score, kind);
  if (level === 0) return null;

  const tiers = matchTiers(kind);
  const tier = tiers[level];
  const steps = matchSteps(kind);
  const current = steps.indexOf(level) + 1;
  const color =
    kind === 'match' && level === MAYBE_LEVEL
      ? 'var(--color-match-maybe)'
      : tier.color;
  const subline =
    headline ?? (kind === 'hype' ? m.text_match_unreleased() : null);

  return {
    signal: {
      key: 'match',
      ...toSignalBase({
        color,
        title: tier.label(),
        segments: steps.length,
        filled: current,
      }),
    },
    subline,
    steps: steps.map((step) => tiers[step].label()),
    current,
    scaleLabel: toScaleLabel(tier.label(), current, steps.length),
    sectionLabel: m.header_match_why(),
  };
}

export function toSentimentTabHeader(
  sentiment: SummarySentiment,
): InsightsTabHeaderData {
  const { verdict, label } = sentiment;
  const current = SENTIMENT_ORDER.indexOf(verdict) + 1;

  return {
    signal: {
      key: 'sentiment',
      tone: verdict,
      ...toSignalBase({
        color: SENTIMENT_COLOR[verdict],
        title: label,
        segments: SENTIMENT_ORDER.length,
        filled: current,
      }),
    },
    subline: m.text_signal_sentiment_analysis(),
    steps: SENTIMENT_ORDER.map((step) => SENTIMENT_LABEL[step]()),
    current,
    scaleLabel: toScaleLabel(label, current, SENTIMENT_ORDER.length),
    sectionLabel: m.header_sentiment_say(),
  };
}

export function toRealityTabHeader(
  tier: RealityTier,
): InsightsTabHeaderData | null {
  if (tier === 'unclear') return null;

  const current = REALITY_ORDER.indexOf(tier) + 1;
  const title = toTranslatedRealityTier(tier);

  return {
    signal: {
      key: 'reality',
      ...toSignalBase({
        color: toRealityTierColor(tier) ?? 'var(--color-text-secondary)',
        title,
        segments: REALITY_ORDER.length,
        filled: current,
      }),
    },
    subline: m.text_reality_check_basis(),
    steps: REALITY_ORDER.map((step) => REALITY_SCALE_LABEL[step]()),
    current,
    scaleLabel: toScaleLabel(title, current, REALITY_ORDER.length),
    sectionLabel: m.header_reality_real(),
  };
}

type SignalParams = {
  color: string;
  title: string;
  segments: number;
  filled: number;
};

function toSignalBase({ color, title, segments, filled }: SignalParams) {
  return {
    color,
    title,
    glyph: { segments, filled, percent: null, center: null },
  };
}
