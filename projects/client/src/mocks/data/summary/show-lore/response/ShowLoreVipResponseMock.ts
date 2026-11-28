import type { MovieLoreResponse } from '$lib/requests/models/MovieLoreResponse.ts';

const BLADE_RUNNER = {
  id: 1234,
  slug: 'blade-runner-1982',
  title: 'Blade Runner',
  year: 1982,
  poster:
    'media.trakt.tv/images/movies/000/001/234/posters/thumb/blade-runner.jpg.webp',
};

const BLADE_RUNNER_2049 = {
  id: 5678,
  slug: 'blade-runner-2049-2017',
  title: 'Blade Runner 2049',
  year: 2017,
  poster:
    'media.trakt.tv/images/movies/000/005/678/posters/thumb/blade-runner-2049.jpg.webp',
};

export const ShowLoreVipResponseMock: MovieLoreResponse = {
  kind: 'series',
  setup: [
    'Decades after the collapse of the Tyrell Corporation, replicants still walk among humans and the people who hunt them keep their own secrets.',
    'A new generation of blade runners is pulled into a conspiracy that reaches back to the first replicant uprising.',
  ],
  watchFirst: {
    verdict: 'helpful',
    note: 'The show builds on the world of both earlier films, but it explains enough to be followed on its own.',
    movies: [BLADE_RUNNER, BLADE_RUNNER_2049],
  },
  earlier: [BLADE_RUNNER, BLADE_RUNNER_2049],
  attribution: 'https://en.wikipedia.org/wiki/Blade_Runner_2099',
  locked: null,
  lore: [
    'Replicants are bioengineered humans made for dangerous work off-world, with a built-in life span.',
    'Blade runners are the police officers licensed to retire replicants that live on Earth illegally.',
  ],
  previously: [
    {
      movie: BLADE_RUNNER,
      summary:
        'In 2019 Los Angeles, the blade runner Rick Deckard is forced out of retirement to hunt four replicants who escaped to Earth.',
    },
    {
      movie: BLADE_RUNNER_2049,
      summary:
        'Thirty years later, the replicant blade runner K uncovers a secret that could end the divide between humans and replicants.',
    },
  ],
};
