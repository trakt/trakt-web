import type { RateNowProps } from './RateNowProps.ts';

export type RatingBadgeProps = {
  target: RateNowProps;
  /**
   * Seats the heart beside the mark instead of inside the popover, for a
   * surface with room to show both answers at once.
   */
  favorite?: boolean;
  /**
   * `chip` sits among action buttons: a pill-shaped hover surface and a dot
   * inviting a rating once watched. `mark` hugs its content. `row` is the
   * summary rate row's: the score at 18px, or a star and the word "Rate".
   */
  look?: 'mark' | 'chip' | 'row';
};
