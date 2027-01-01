export type StorySlidesProps = {
  slideKey: string | undefined;
  direction: 1 | -1;
  onSwipe: (direction: 1 | -1) => boolean;
};
