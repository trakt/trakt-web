import { SeasonRecapPublicResponseMock } from '$mocks/data/summary/season-recap/response/SeasonRecapPublicResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { toRecapScenes } from './toRecapScenes.ts';

const STILL = {
  url: 'https://media.trakt.tv/still.webp' as const,
  x: 40,
  y: 30,
};

const toScenes = (still: typeof STILL | null) =>
  toRecapScenes({
    ...SeasonRecapPublicResponseMock,
    scenes: { moments: [{ point: 1, episode: null, still }], standings: [] },
  });

describe('mapper: toRecapScenes', () => {
  it('should be missing when the season has no scenes', () => {
    expect(toRecapScenes(SeasonRecapPublicResponseMock)).toBeNull();
  });

  it('should be missing when no moment has a picture', () => {
    expect(toScenes(null)).toBeNull();
  });

  it('should carry every moment and standing of the season', () => {
    const scenes = toScenes(STILL);

    expect(scenes?.season).toBe(SeasonRecapPublicResponseMock.season);
    expect(scenes?.moments).toHaveLength(
      SeasonRecapPublicResponseMock.keyPoints.length,
    );
    expect(scenes?.standings).toHaveLength(
      SeasonRecapPublicResponseMock.whereThingsStand.length,
    );
  });
});
