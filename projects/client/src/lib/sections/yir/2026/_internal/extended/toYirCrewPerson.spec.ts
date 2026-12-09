import { YirDetailMappedMock } from '$mocks/data/users/mapped/YirDetailMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toYirCrewPerson } from './toYirCrewPerson.ts';

describe('util: toYirCrewPerson', () => {
  it('should add show and movie minutes and plays', () => {
    const { shows, movies } = YirDetailMappedMock.stats;
    const result = toYirCrewPerson({
      detail: YirDetailMappedMock,
      name: 'Sean',
      avatar: null,
    });

    expect(result.hours).toBe(
      (shows.minutes.total + movies.minutes.total) / 60,
    );
    expect(result.plays).toBe(shows.playCounts.total + movies.playCounts.total);
  });

  it('should keep the avatar', () => {
    const avatar = {
      url: 'https://media.trakt.tv/users/1/avatar.webp',
    };
    const result = toYirCrewPerson({
      detail: YirDetailMappedMock,
      name: 'Sean',
      avatar,
    });

    expect(result.avatar).toEqual(avatar);
  });
});
