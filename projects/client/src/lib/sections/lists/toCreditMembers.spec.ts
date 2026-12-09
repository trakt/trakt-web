import { mapToMediaCrew } from '$lib/requests/_internal/mapToMediaCrew.ts';
import type { PeopleResponse } from '@trakt/api';
import { describe, expect, it } from 'vitest';
import { toCreditMembers } from './toCreditMembers.ts';

describe('util: toCreditMembers', () => {
  const response = {
    cast: [
      {
        character: 'Juliette Nichols',
        person: {
          name: 'Rebecca Ferguson',
          ids: { trakt: 447271, slug: 'rebecca-ferguson' },
        },
      },
    ],
  } as unknown as PeopleResponse;

  const crew = mapToMediaCrew(response, {
    media: 'show',
    id: 180770,
    token: '1794787200-mac',
  });

  describe('portrait context', () => {
    it('should carry the portrait context while the cast shows characters', () => {
      const { cast } = toCreditMembers({
        crew,
        type: 'show',
        face: 'character',
      });

      expect(cast.at(0)?.portraitOf).toBe('show-180770');
    });

    it('should drop the portrait context while the cast shows actors', () => {
      const { cast } = toCreditMembers({ crew, type: 'show', face: 'actor' });

      expect(cast.at(0)?.portraitOf).toBeUndefined();
    });
  });
});
