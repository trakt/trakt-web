import { NOOP_FN } from '$lib/utils/constants.ts';
import { prefersReducedMotion } from '$lib/utils/devices/prefersReducedMotion.ts';
import { MotionCurve } from './MotionCurve.ts';
import { MotionDuration } from './MotionDuration.ts';
import { MotionSpring } from './MotionSpring.ts';
import { playMotion } from './playMotion.ts';

const LEAVE_DISTANCE = 24;
const ENTER_DISTANCE = 40;
const ENTER_GAP = 60;
const ANIMATED_EPISODES = 6;
const CURRENT_SEASON = '.trakt-season-item.is-current-season';
const EPISODE = '.trakt-season-episode-item';

const toSign = (element: Element) =>
  getComputedStyle(element).direction === 'rtl' ? -1 : 1;

const toVisibleEpisodes = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>(EPISODE)]
    .filter((episode) => {
      const { left, right } = episode.getBoundingClientRect();
      return right > 0 && left < globalThis.innerWidth;
    })
    .slice(0, ANIMATED_EPISODES);

export const seasonStepUp = {
  tick: (root: HTMLElement) => {
    const tag = root.querySelector(`${CURRENT_SEASON} .trakt-indicator-tags`);
    if (!tag || prefersReducedMotion()) return;

    playMotion({
      element: tag,
      keyframes: [{ scale: '0.4' }, { scale: '1' }],
      options: MotionSpring.bouncy,
    });
  },

  leave: async (root: HTMLElement) => {
    if (prefersReducedMotion()) return;

    const distance = -LEAVE_DISTANCE * toSign(root);
    await Promise.all(
      toVisibleEpisodes(root).map((element) =>
        playMotion({
          element,
          keyframes: [
            { transform: 'none', opacity: 1 },
            { transform: `translateX(${distance}px)`, opacity: 0 },
          ],
          options: {
            duration: MotionDuration.micro,
            easing: MotionCurve.in,
            fill: 'forwards',
          },
        }).finished.catch(NOOP_FN),
      ),
    );
  },

  enter: (root: HTMLElement) => {
    if (prefersReducedMotion()) return;

    const season = root.querySelector(CURRENT_SEASON);
    if (season) {
      playMotion({
        element: season,
        keyframes: [{ scale: '0.96' }, { scale: '1' }],
        options: MotionSpring.bouncy,
      });
    }

    const distance = ENTER_DISTANCE * toSign(root);
    toVisibleEpisodes(root).forEach((element, index) =>
      playMotion({
        element,
        keyframes: [
          { transform: `translateX(${distance}px)`, opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        options: {
          ...MotionSpring.gentle,
          delay: index * ENTER_GAP,
          fill: 'backwards',
        },
      }),
    );
  },
};
