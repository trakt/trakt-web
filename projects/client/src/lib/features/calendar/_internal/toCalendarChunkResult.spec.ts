import { UpcomingEpisodesMappedMock } from '$mocks/data/calendars/mapped/UpcomingEpisodesMappedMock.ts';
import { lastValueFrom, of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import type { EpisodeTypeFilter } from '../models/EpisodeTypeFilter.ts';
import { toCalendarChunkResult } from './toCalendarChunkResult.ts';

const start = new Date(2025, 1, 3);
const episode = UpcomingEpisodesMappedMock.slice(0, 1).map((entry) => ({
  ...entry,
  type: 'standard' as const,
  effectiveReleaseDate: start,
}));

const toResult = (episodeType: EpisodeTypeFilter) =>
  toCalendarChunkResult({
    items: of(episode),
    isLoading: of(false),
    episodeType: of(episodeType),
    start,
    days: 7,
  });

const countItems = async (episodeType: EpisodeTypeFilter) => {
  const calendar = await lastValueFrom(toResult(episodeType).calendar);

  return calendar.flatMap(({ items }) => items).length;
};

describe('util: toCalendarChunkResult', () => {
  it('should place the items on the requested days', async () => {
    expect(await countItems('all')).toBe(1);
  });

  it('should hide items the episode type filter rejects', async () => {
    expect(await countItems('premieres')).toBe(0);
  });

  it('should still report upstream items when the filter hides them all', async () => {
    const { hasUpstreamItems } = toResult('premieres');

    expect(await lastValueFrom(hasUpstreamItems)).toBe(true);
  });
});
