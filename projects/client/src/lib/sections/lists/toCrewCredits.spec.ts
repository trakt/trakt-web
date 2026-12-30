import { EMPTY_CREW } from '$lib/requests/_internal/mapToMediaCrew.ts';
import type { CrewMember } from '$lib/requests/models/MediaCrew.ts';
import { describe, expect, it } from 'vitest';
import { toCrewCredits } from './toCrewCredits.ts';

const headshot = {
  url: {
    thumb: 'https://media.trakt.tv/people/1/thumb/headshot.webp',
    medium: 'https://media.trakt.tv/people/1/medium/headshot.webp',
  },
} as const;

const member = (key: string, job: string, rest = {}): CrewMember => ({
  key,
  name: key,
  jobs: [job],
  headshot,
  ...rest,
});

describe('util: toCrewCredits', () => {
  it('should list creators, then directors, then writers', () => {
    const credits = toCrewCredits({
      ...EMPTY_CREW,
      writers: [member('writer', 'Writer')],
      directors: [member('director', 'Director')],
      creators: [member('creator', 'Creator')],
    });

    expect(credits.map(({ key, position }) => [key, position])).toEqual([
      ['creator', 'created by'],
      ['director', 'directing'],
      ['writer', 'writing'],
    ]);
  });

  it('should list a person once with every job, under their first department', () => {
    const credits = toCrewCredits({
      ...EMPTY_CREW,
      creators: [member('taran', 'Creator', { episodeCount: 2 })],
      directors: [member('taran', 'Director', { episodeCount: 6 })],
    });

    expect(credits).toEqual([
      {
        key: 'taran',
        name: 'taran',
        subtitle: 'Creator, Director',
        headshotUrl: headshot.url.thumb,
        position: 'created by',
        episodeCount: 6,
      },
    ]);
  });

  it('should list assistants after the directors and writers', () => {
    const credits = toCrewCredits({
      ...EMPTY_CREW,
      directors: [
        member('assistant', 'First Assistant Director'),
        member('director', 'Director'),
      ],
      writers: [member('writer', 'Writer')],
    });

    expect(credits.map(({ key }) => key)).toEqual([
      'director',
      'writer',
      'assistant',
    ]);
  });

  it('should be empty when a title has no crew', () => {
    expect(toCrewCredits(EMPTY_CREW)).toEqual([]);
  });
});
