type FullScreenPosterViewParams = {
  isAvailable: boolean;
  isReducedMotion: boolean;
};

export function toFullScreenPosterView({
  isAvailable,
  isReducedMotion,
}: FullScreenPosterViewParams) {
  if (!isAvailable) return 'unavailable';
  if (isReducedMotion) return 'reduced-motion';

  return 'live';
}
