import { RecommendedByMappedMock } from '$mocks/data/shares/mapped/RecommendedByMappedMock.ts';
import { MediaSocialMappedMock } from '$mocks/data/summary/common/mapped/MediaSocialMappedMock.ts';
import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toSocialDrawerRows } from './toSocialDrawerRows.ts';

const STRANGER = {
  ...UserProfileHarryMappedMock,
  id: 9001,
  key: 'user-9001',
  username: 'stranger',
  slug: 'stranger',
};

describe('util: toSocialDrawerRows', () => {
  it('should list the feed in order when nobody shared the title', () => {
    const rows = toSocialDrawerRows({
      entries: MediaSocialMappedMock,
      recommendedBy: null,
    });

    expect(rows.shared).toEqual([]);
    expect(rows.otherSharers).toBe(0);
    expect(rows.rest.map((row) => row.activity)).toEqual(MediaSocialMappedMock);
    expect(rows.rest.every((row) => !row.isShared)).toBe(true);
  });

  it('should lead with a sharer and fold their activity into one row', () => {
    const rows = toSocialDrawerRows({
      entries: MediaSocialMappedMock,
      recommendedBy: RecommendedByMappedMock,
    });
    const [harry, kim] = MediaSocialMappedMock;

    expect(rows.shared).toHaveLength(1);
    expect(rows.shared.at(0)?.isShared).toBe(true);
    expect(rows.shared.at(0)?.activity).toBe(harry);
    expect(rows.rest.map((row) => row.activity)).toEqual([kim]);
  });

  it('should give a sharer you do not follow a row of their own', () => {
    const rows = toSocialDrawerRows({
      entries: MediaSocialMappedMock,
      recommendedBy: { users: [STRANGER], otherCount: 0 },
    });

    expect(rows.shared.map((row) => row.user.id)).toEqual([STRANGER.id]);
    expect(rows.shared.at(0)?.activity).toBeNull();
    expect(rows.rest).toHaveLength(MediaSocialMappedMock.length);
  });

  it('should list a repeated sharer once', () => {
    const rows = toSocialDrawerRows({
      entries: [],
      recommendedBy: { users: [STRANGER, STRANGER], otherCount: 0 },
    });

    expect(rows.shared).toHaveLength(1);
  });

  it('should pass on how many sharers are not listed', () => {
    const rows = toSocialDrawerRows({
      entries: [],
      recommendedBy: RecommendedByMappedMock,
    });

    expect(rows.otherSharers).toBe(RecommendedByMappedMock.otherCount);
  });
});
