import animeVoyager from './assets/anime-voyager.webp';
import cinephile from './assets/cinephile.webp';
import comfortRewatcher from './assets/comfort-rewatcher.webp';
import critic from './assets/critic.webp';
import loyalist from './assets/loyalist.webp';
import omnivore from './assets/omnivore.webp';
import openingAct from './assets/opening-act.webp';
import weekendMarathoner from './assets/weekend-marathoner.webp';

export type YirPoster = {
  src: string;
  rotation: number;
};

export const YIR_RIBBONS: ReadonlyArray<ReadonlyArray<YirPoster>> = [
  [
    { src: animeVoyager, rotation: -4 },
    { src: critic, rotation: 2 },
    { src: weekendMarathoner, rotation: -1 },
    { src: omnivore, rotation: 3 },
  ],
  [
    { src: openingAct, rotation: 2 },
    { src: cinephile, rotation: -3 },
    { src: loyalist, rotation: 1 },
    { src: comfortRewatcher, rotation: -2 },
  ],
];
