import type { LoreV2Response } from '$lib/requests/models/LoreV2Response.ts';

export const LoreV2ResponseMock: LoreV2Response = {
  openingLine: 'The lighthouse was built before the town it guards.',
  source: 'book',
  watchFor: [
    {
      title: 'The lamp',
      before: 'Notice who lights it.',
      after: 'Only the keeper ever did.',
      season: 1,
    },
  ],
  chapters: [
    {
      title: 'The island',
      teaser: 'Where all of it takes place.',
      reveals: 'nothing',
      season: null,
      form: 'notes',
      entries: [
        { title: 'The rock', text: 'Nothing grows on it.' },
        { title: 'The stairs', text: 'There are ninety nine of them.' },
      ],
      entryCount: 2,
      locked: false,
    },
    {
      title: 'The keeper',
      teaser: 'What he never said.',
      reveals: 'story',
      season: 1,
      form: 'notes',
      entries: [{ title: 'The letter', text: 'It was never sent.' }],
      entryCount: 1,
      locked: false,
    },
  ],
  attribution: 'https://en.wikipedia.org/wiki/Lighthouse',
};
