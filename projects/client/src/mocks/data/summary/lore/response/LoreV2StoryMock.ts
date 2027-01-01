import type { LoreV2Response } from '$lib/requests/models/LoreV2Response.ts';

export const LoreV2StoryMock: NonNullable<LoreV2Response['story']> = {
  cards: [
    {
      reveals: 'nothing',
      season: null,
      text: 'Nothing ever grew on the rock.',
      picture: {
        url: 'media.trakt.tv/lore/movies/77/rock.webp',
        focus: 30,
        generated: true,
      },
    },
    {
      reveals: 'nothing',
      season: null,
      text: 'One keeper lived there with a lamp.',
      picture: null,
    },
    {
      reveals: 'story',
      season: 1,
      text: 'The keeper writes a letter.',
      picture: {
        url: 'media.trakt.tv/lore/movies/77/letter.webp',
        focus: 70,
        generated: false,
      },
    },
    {
      reveals: 'story',
      season: 2,
      text: 'He never sends it.',
      picture: null,
    },
  ],
  cardCount: 4,
};
