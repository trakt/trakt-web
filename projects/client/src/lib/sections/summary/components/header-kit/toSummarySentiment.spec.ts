import { ShowSiloSentimentMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloSentimentMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toSummarySentiment } from './toSummarySentiment.ts';

describe('util: toSummarySentiment', () => {
  it('should take the verdict and percent from the API', () => {
    const result = toSummarySentiment({
      ...ShowSiloSentimentMappedMock,
      overall: 'mixed',
      score: 0.52,
    });

    expect(result?.verdict).toBe('mixed');
    expect(result?.percent).toBe(52);
  });

  it('should count pros against cons when the API gave no verdict', () => {
    const result = toSummarySentiment({
      ...ShowSiloSentimentMappedMock,
      overall: null,
      score: null,
    });

    expect(result?.verdict).toBe('positive');
    expect(result?.percent).toBeNull();
  });

  it('should be empty without any pros or cons', () => {
    const result = toSummarySentiment({
      ...ShowSiloSentimentMappedMock,
      aspect: { pros: [], cons: [] },
    });

    expect(result).toBeNull();
  });
});
