import type { RealityCheck } from '$lib/requests/models/RealityCheck.ts';
import { RealityCheckVipMappedMock } from '$mocks/data/summary/reality-check/mapped/RealityCheckVipMappedMock.ts';
import { describe, expect, it } from 'vitest';
import type { SummarySentiment } from '../../../header-kit/toSummarySentiment.ts';
import type { InsightsMatch } from './InsightsMatch.ts';
import { toInsightSignals } from './toInsightSignals.ts';

const SENTIMENT: SummarySentiment = {
  verdict: 'positive',
  label: 'Positive',
  percent: 85,
  bullets: ['Pro one.', 'Pro two.', 'Pro three.'],
};

const MATCH: InsightsMatch = {
  score: 92,
  kind: 'match',
  reasons: ['Reason one.', 'Reason two.', 'Reason three.'],
};

const REALITY: RealityCheck = {
  ...RealityCheckVipMappedMock,
  verdict: 'mostly_true',
};

const BASE = {
  sentiment: null,
  reality: null,
  match: null,
  isUpcoming: false,
  releaseLine: null,
  display: 'steps' as const,
  locale: 'en',
};

const keys = (result: ReturnType<typeof toInsightSignals>) =>
  result?.signals.map(({ key }) => key);

describe('util: toInsightSignals', () => {
  describe('availability', () => {
    it('should show three tiles and no facts when all signals are on', () => {
      const result = toInsightSignals({
        ...BASE,
        sentiment: SENTIMENT,
        match: MATCH,
        reality: REALITY,
      });

      expect(keys(result)).toEqual(['match', 'sentiment', 'reality']);
      expect(result?.facts).toEqual([]);
      expect(result?.meta).toEqual({
        lead: 'Top pick for you',
        rest: 'well reviewed · mostly true',
      });
    });

    it('should show two tiles and one sentiment fact for insights and match', () => {
      const result = toInsightSignals({
        ...BASE,
        sentiment: SENTIMENT,
        match: MATCH,
      });

      expect(keys(result)).toEqual(['match', 'sentiment']);
      expect(result?.facts).toEqual(['Pro one.']);
      expect(result?.meta).toEqual({
        lead: 'Top pick for you',
        rest: 'well reviewed',
      });
    });

    it('should show two tiles and one sentiment fact for insights and reality', () => {
      const result = toInsightSignals({
        ...BASE,
        sentiment: SENTIMENT,
        reality: REALITY,
      });

      expect(keys(result)).toEqual(['sentiment', 'reality']);
      expect(result?.facts).toEqual(['Pro one.']);
      expect(result?.meta).toEqual({
        lead: 'Well reviewed',
        rest: 'mostly true',
      });
    });

    it('should show two tiles and one match reason for match and reality', () => {
      const result = toInsightSignals({
        ...BASE,
        match: MATCH,
        reality: REALITY,
      });

      expect(keys(result)).toEqual(['match', 'reality']);
      expect(result?.facts).toEqual(['Reason one.']);
    });

    it('should fall back to the classic column when only insights is on', () => {
      const result = toInsightSignals({ ...BASE, sentiment: SENTIMENT });

      expect(result?.signals).toEqual([]);
      expect(result?.verdict).toBe(SENTIMENT);
      expect(result?.meta).toBeNull();
      expect(result?.facts).toEqual(SENTIMENT.bullets);
    });

    it('should show one tile and two reasons when only match is on', () => {
      const result = toInsightSignals({ ...BASE, match: MATCH });

      expect(keys(result)).toEqual(['match']);
      expect(result?.facts).toEqual(['Reason one.', 'Reason two.']);
      expect(result?.meta).toEqual({ lead: 'Top pick for you', rest: null });
    });

    it('should show one tile and two reality notes when only reality is on', () => {
      const result = toInsightSignals({ ...BASE, reality: REALITY });

      expect(keys(result)).toEqual(['reality']);
      expect(result?.facts).toEqual([
        REALITY.summary,
        'Erica Albright is a fictional character.',
      ]);
      expect(result?.factColor).toBe('var(--green-200)');
    });

    it('should remove the column when there are no signals', () => {
      expect(toInsightSignals(BASE)).toBeNull();
    });

    it('should treat an unclear reality check as no signal', () => {
      const result = toInsightSignals({
        ...BASE,
        reality: { ...REALITY, verdict: 'unclear' },
      });

      expect(result).toBeNull();
    });

    it('should not show a match without a score', () => {
      const result = toInsightSignals({
        ...BASE,
        match: { ...MATCH, score: null },
      });

      expect(result).toBeNull();
    });
  });

  describe('unreleased', () => {
    const upcoming = {
      ...BASE,
      isUpcoming: true,
      sentiment: SENTIMENT,
      reality: REALITY,
      match: { ...MATCH, kind: 'hype' as const },
      releaseLine: 'Releases December 18, 2026.',
    };

    it('should drop sentiment and reality and keep the match tile', () => {
      const result = toInsightSignals(upcoming);

      expect(keys(result)).toEqual(['match']);
      expect(result?.signals.at(0)?.title).toBe("Can't wait");
    });

    it('should end the two facts on the release date', () => {
      const result = toInsightSignals(upcoming);

      expect(result?.facts).toEqual([
        'Reason one.',
        'Releases December 18, 2026.',
      ]);
    });

    it('should remove the column when no match is available', () => {
      expect(toInsightSignals({ ...upcoming, match: null })).toBeNull();
    });
  });

  describe('match tiers', () => {
    const tier = (score: number) =>
      toInsightSignals({ ...BASE, match: { ...MATCH, score } })?.signals.at(0);

    it('should fill the ring by tier and name the long shot', () => {
      expect(tier(95)?.glyph.filled).toBe(5);
      expect(tier(75)?.glyph.filled).toBe(4);
      expect(tier(50)?.glyph.filled).toBe(3);
      expect(tier(20)?.glyph.filled).toBe(2);
      expect(tier(5)?.glyph.filled).toBe(1);
      expect(tier(20)?.title).toBe('Not your usual');
      expect(tier(5)?.title).toBe('Not for you');
      expect(tier(5)?.subline).toBe('From your ratings');
    });

    it('should colour maybe sand and leave the other tiers on their palette', () => {
      expect(tier(50)?.color).toBe('var(--color-match-maybe)');
      expect(tier(75)?.color).toBe('var(--blue-300)');
      expect(tier(95)?.color).toBe('var(--yellow-400)');
    });

    it('should describe the tier in words for assistive tech', () => {
      expect(tier(95)?.label).toBe('Top pick, 5 of 5');
    });
  });

  describe('percent display', () => {
    const result = toInsightSignals({
      ...BASE,
      display: 'percent',
      sentiment: SENTIMENT,
      match: MATCH,
      reality: REALITY,
    });

    it('should fill match and sentiment as one arc with the number inside', () => {
      const [match, sentiment] = result?.signals ?? [];

      expect(match?.glyph).toMatchObject({ percent: 92, center: '92' });
      expect(match?.subline).toBe('92% match · From your ratings');
      expect(sentiment?.glyph).toMatchObject({ percent: 85, center: '85' });
      expect(sentiment?.subline).toBe('85% positive · Sentiment analysis');
    });

    it('should keep reality in four segments, printed as a fraction', () => {
      const reality = result?.signals.at(2);

      expect(reality?.glyph).toMatchObject({
        segments: 4,
        filled: 3,
        percent: null,
        center: '3/4',
      });
    });
  });

  describe('reality', () => {
    it('should title the tier and quote the first sentence of the check', () => {
      const signal = toInsightSignals({
        ...BASE,
        reality: {
          ...REALITY,
          verdict: 'loose',
          summary: 'The silo is invented. Its fear is not.',
        },
      })?.signals.at(0);

      expect(signal?.title).toBe('Loosely based');
      expect(signal?.color).toBe('var(--yellow-400)');
      expect(signal?.subline).toBe('Reality check · The silo is invented.');
    });
  });

  describe('sentiment', () => {
    it('should read the verdict into ring, title and label', () => {
      const signal = toInsightSignals({
        ...BASE,
        match: MATCH,
        sentiment: { ...SENTIMENT, verdict: 'mixed', label: 'Mixed' },
      })?.signals.at(1);

      expect(signal?.glyph.filled).toBe(2);
      expect(signal?.color).toBe('var(--yellow-400)');
      expect(signal?.title).toBe('Mixed');
      expect(signal?.subline).toBe('Sentiment analysis');
      expect(signal?.label).toBe('Mixed reviews, 85% positive');
    });
  });

  describe('gist line', () => {
    const lead = (match: InsightsMatch) =>
      toInsightSignals({ ...BASE, match })?.meta?.lead;

    it.each([
      [5, 'match', 'Not for you'],
      [20, 'match', 'Not your usual'],
      [50, 'match', 'Maybe for you'],
      [80, 'match', 'For you'],
      [95, 'match', 'Top pick for you'],
      [20, 'hype', 'Not your usual'],
      [50, 'hype', 'Maybe for you'],
      [75, 'hype', 'Looking good'],
      [90, 'hype', "Can't wait"],
    ] as const)('should map a %i %s score to "%s"', (score, kind, expected) => {
      expect(lead({ score, kind, reasons: [] })).toBe(expected);
    });

    it.each([
      ['positive', 'Well reviewed'],
      ['mixed', 'Mixed reviews'],
      ['negative', 'Poorly reviewed'],
    ] as const)('should map %s sentiment to "%s"', (verdict, expected) => {
      const result = toInsightSignals({
        ...BASE,
        sentiment: { ...SENTIMENT, verdict },
        reality: REALITY,
      });

      expect(result?.meta?.lead).toBe(expected);
    });

    it.each([
      ['faithful', 'Faithful'],
      ['mostly_true', 'Mostly true'],
      ['loose', 'Loosely based'],
      ['in_name_only', 'In name only'],
    ] as const)('should map %s reality to "%s"', (verdict, expected) => {
      const result = toInsightSignals({
        ...BASE,
        match: MATCH,
        reality: { ...REALITY, verdict },
      });

      expect(result?.meta?.rest).toBe(expected.toLowerCase());
    });

    it('should list only present signals in match, sentiment, reality order', () => {
      const result = toInsightSignals({
        ...BASE,
        sentiment: SENTIMENT,
        reality: REALITY,
      });

      expect(result?.meta).toEqual({
        lead: 'Well reviewed',
        rest: 'mostly true',
      });
    });
  });
});
